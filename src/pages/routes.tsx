/**
 * Route table: the single place paths live. Components import from here
 * instead of hardcoding strings.
 */
import type { RouteObject } from 'react-router-dom';
import { routes } from '../config';
import { ConsolePage } from './ConsolePage';
import { NotFoundPage } from './NotFoundPage';
import { PlaygroundPage } from './PlaygroundPage';

export const appRoutes: RouteObject[] = [
  { path: routes.console, element: <ConsolePage /> },
  { path: routes.playground, element: <PlaygroundPage /> },
  { path: '*', element: <NotFoundPage /> },
];
