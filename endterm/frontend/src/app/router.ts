import { createElement, lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { createBrowserRouter } from 'react-router';
import { LoadingState } from '../components/common/LoadingState.tsx';
import { ProtectedRoute } from '../components/common/ProtectedRoute.tsx';
import { AuthLayout } from '../components/layout/AuthLayout.tsx';
import { MainLayout } from '../components/layout/MainLayout.tsx';
import HomePage from '../pages/Home/Home.tsx';

function withSuspense(Component: LazyExoticComponent<ComponentType>) {
  return createElement(
    Suspense,
    { fallback: createElement(LoadingState) },
    createElement(Component),
  );
}

const AboutPage = lazy(() => import('../pages/About/About.tsx'));
const CreaturesPage = lazy(() => import('../pages/Creatures/Creatures.tsx'));
const CreatureDetailsPage = lazy(() => import('../pages/CreatureDetails/CreatureDetails.tsx'));
const DashboardPage = lazy(() => import('../pages/Dashboard/Dashboard.tsx'));
const HabitatsPage = lazy(() => import('../pages/Habitats/Habitats.tsx'));
const ProfilePage = lazy(() => import('../pages/Profile/Profile.tsx'));
const LoginPage = lazy(() => import('../pages/Login/Login.tsx'));
const SignupPage = lazy(() => import('../pages/Signup/Signup.tsx'));
const OfflinePage = lazy(() => import('../pages/Offline/Offline.tsx'));
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFound.tsx'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: createElement(MainLayout),
    children: [
      { index: true, element: createElement(HomePage) },
      { path: 'about', element: createElement(AboutPage) },
      { path: 'creatures', element: createElement(CreaturesPage) },
      { path: 'creatures/:id', element: createElement(CreatureDetailsPage) },
      { path: 'offline', element: createElement(OfflinePage) },
      {
        element: createElement(ProtectedRoute),
        children: [
          { path: 'dashboard', element: createElement(DashboardPage) },
          { path: 'habitats', element: createElement(HabitatsPage) },
          { path: 'profile', element: createElement(ProfilePage) },
        ],
      },
    ],
  },
  {
    element: createElement(AuthLayout),
    children: [
      { path: 'login', element: createElement(LoginPage) },
      { path: 'signup', element: createElement(SignupPage) },
    ],
  },
  {
    path: '*',
    element: withSuspense(NotFoundPage),
  },
]);
