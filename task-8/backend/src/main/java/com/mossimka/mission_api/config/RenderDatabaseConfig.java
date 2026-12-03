package com.mossimka.mission_api.config;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.boot.jdbc.autoconfigure.JdbcConnectionDetails;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.context.annotation.Conditional;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.type.AnnotatedTypeMetadata;
import org.springframework.util.StringUtils;

/**
 * Render exposes managed PostgreSQL with a libpq-style connection string
 * ({@code postgresql://user:password@host:5432/database}), but the PostgreSQL
 * JDBC driver only accepts URLs that start with {@code jdbc:}. When the raw
 * value is copied into {@code SPRING_DATASOURCE_URL}, startup fails with
 * {@code 'url' must start with "jdbc"}.
 *
 * <p>This configuration only activates for a non-JDBC PostgreSQL URL and
 * rewrites it before the pooled {@code DataSource} is created. Credentials
 * embedded in the URL are moved into the connection details, while explicit
 * {@code SPRING_DATASOURCE_USERNAME}/{@code SPRING_DATASOURCE_PASSWORD}
 * values still take precedence.
 */
@Configuration(proxyBeanMethods = false)
@Conditional(RenderDatabaseConfig.NonJdbcPostgresUrlCondition.class)
public class RenderDatabaseConfig {

    private static final String JDBC_POSTGRES_PREFIX = "jdbc:postgresql://";
    private static final String POSTGRES_PREFIX = "postgres://";
    private static final String POSTGRESQL_PREFIX = "postgresql://";

    @Bean
    JdbcConnectionDetails jdbcConnectionDetails(Environment environment) {
        String rawUrl = firstNonBlank(
                environment.getProperty("spring.datasource.url"),
                environment.getProperty("DATABASE_URL"));
        ConnectionDetails details = ConnectionDetails.parse(rawUrl);

        String username = firstNonBlank(
                environment.getProperty("spring.datasource.username"),
                details.username());
        String password = firstNonBlank(
                environment.getProperty("spring.datasource.password"),
                details.password());

        return new JdbcConnectionDetails() {
            @Override
            public String getUsername() {
                return username;
            }

            @Override
            public String getPassword() {
                return password;
            }

            @Override
            public String getJdbcUrl() {
                return details.jdbcUrl();
            }
        };
    }

    private static String firstNonBlank(String... values) {
        for (String value : values) {
            if (StringUtils.hasText(value)) {
                return value;
            }
        }
        return null;
    }

    private static String decode(String value) {
        // URLDecoder treats "+" as a space; PostgreSQL passwords may contain a
        // literal "+", so protect it before percent-decoding.
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }

    static final class NonJdbcPostgresUrlCondition implements Condition {

        @Override
        public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
            Environment environment = context.getEnvironment();
            String url = firstNonBlank(
                    environment.getProperty("spring.datasource.url"),
                    environment.getProperty("DATABASE_URL"));
            if (!StringUtils.hasText(url)) {
                return false;
            }

            String normalized = url.trim().toLowerCase(Locale.ROOT);
            return normalized.startsWith(POSTGRES_PREFIX)
                    || normalized.startsWith(POSTGRESQL_PREFIX);
        }
    }

    record ConnectionDetails(String jdbcUrl, String username, String password) {

        static ConnectionDetails parse(String rawUrl) {
            String url = rawUrl.trim();
            String lowerCaseUrl = url.toLowerCase(Locale.ROOT);

            if (lowerCaseUrl.startsWith(POSTGRES_PREFIX)) {
                url = JDBC_POSTGRES_PREFIX + url.substring(POSTGRES_PREFIX.length());
            } else if (lowerCaseUrl.startsWith(POSTGRESQL_PREFIX)) {
                url = JDBC_POSTGRES_PREFIX + url.substring(POSTGRESQL_PREFIX.length());
            }

            String username = null;
            String password = null;

            if (url.startsWith(JDBC_POSTGRES_PREFIX)) {
                String remainder = url.substring(JDBC_POSTGRES_PREFIX.length());
                int authorityEnd = remainder.indexOf('/');
                if (authorityEnd < 0) {
                    authorityEnd = remainder.length();
                }

                String authority = remainder.substring(0, authorityEnd);
                int userInfoEnd = authority.lastIndexOf('@');
                if (userInfoEnd >= 0) {
                    String userInfo = authority.substring(0, userInfoEnd);
                    String host = authority.substring(userInfoEnd + 1);
                    int passwordStart = userInfo.indexOf(':');

                    if (passwordStart >= 0) {
                        username = decode(userInfo.substring(0, passwordStart));
                        password = decode(userInfo.substring(passwordStart + 1));
                    } else {
                        username = decode(userInfo);
                    }

                    url = JDBC_POSTGRES_PREFIX + host + remainder.substring(authorityEnd);
                }
            }

            return new ConnectionDetails(url, username, password);
        }
    }
}
