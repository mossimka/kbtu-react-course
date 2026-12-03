package com.mossimka.mission_api.config;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class RenderDatabaseConfigTest {

    @Test
    void rewritesRenderUrlAndExtractsCredentials() {
        RenderDatabaseConfig.ConnectionDetails details = RenderDatabaseConfig.ConnectionDetails.parse(
                "postgresql://mission:s3cret@dpg-abc-a.oregon-postgres.render.com:5432/missions");

        assertThat(details.jdbcUrl())
                .isEqualTo("jdbc:postgresql://dpg-abc-a.oregon-postgres.render.com:5432/missions");
        assertThat(details.username()).isEqualTo("mission");
        assertThat(details.password()).isEqualTo("s3cret");
    }

    @Test
    void acceptsShortPostgresSchemeAndEncodedPassword() {
        RenderDatabaseConfig.ConnectionDetails details = RenderDatabaseConfig.ConnectionDetails.parse(
                "postgres://mission:p%40ss+word@localhost:5432/missions?sslmode=require");

        assertThat(details.jdbcUrl())
                .isEqualTo("jdbc:postgresql://localhost:5432/missions?sslmode=require");
        assertThat(details.username()).isEqualTo("mission");
        assertThat(details.password()).isEqualTo("p@ss+word");
    }

    @Test
    void keepsUrlWithoutCredentials() {
        RenderDatabaseConfig.ConnectionDetails details = RenderDatabaseConfig.ConnectionDetails.parse(
                "postgresql://database:5432/missions");

        assertThat(details.jdbcUrl()).isEqualTo("jdbc:postgresql://database:5432/missions");
        assertThat(details.username()).isNull();
        assertThat(details.password()).isNull();
    }

    @Test
    void leavesJdbcUrlUnchanged() {
        RenderDatabaseConfig.ConnectionDetails details = RenderDatabaseConfig.ConnectionDetails.parse(
                "jdbc:postgresql://database:5432/missions");

        assertThat(details.jdbcUrl()).isEqualTo("jdbc:postgresql://database:5432/missions");
        assertThat(details.username()).isNull();
        assertThat(details.password()).isNull();
    }
}
