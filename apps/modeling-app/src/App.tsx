import {
    createHashRouter,
    RouterProvider,
    Navigate,
    Outlet,
    type UIMatch,
} from 'react-router-dom';
import type { ReactNode } from 'react';
import ErrorPage from './components/ErrorPage';
import { useDataQuery } from '@dhis2/app-runtime';
import i18n from '@dhis2/d2-i18n';
import './locales';
import './App.module.css';
import PageWrapper from './components/PageWrapper';
import { SetChapUrl } from './features/route-api/SetChapUrl';
import { ModelingDefaults } from './components/ModelingDefaults/ModelingDefaults';
import { SettingsLayout } from './features/settings/SettingsLayout';
import { GeneralSettings } from './features/settings/GeneralSettings';
import { DataPruningCard } from './features/settings/DataPruning';
import { ExperimentalSettings } from './features/settings/Experimental';
import { CssReset, CssVariables } from '@dhis2/ui';
import { Layout } from './components/layout/Layout';
import { RouteValidator } from './components/RouteValidator';
import InfoAboutReportingBugs from './features/common-features/InfoAboutReportingBugs/InfoAboutReportingBugs';
import WarnAboutIncompatibleVersion from './features/common-features/WarnAboutIncompatibleVersion/WarnAboutIncompatibleVersion';
import { Dhis2VersionWarning } from './components/Dhis2VersionWarning/Dhis2VersionWarning';
import { DashboardPage } from './pages/DashboardPage';
import { GuidedSetupLayout } from './pages/GuidedSetupPage/GuidedSetupLayout';
import { DataPage } from './pages/GuidedSetupPage/DataPage';
import { EvaluatePage } from './pages/GuidedSetupPage/EvaluatePage';
import { ChooseModelPage } from './pages/GuidedSetupPage/ChooseModelPage';
import { BenchmarksPage } from './pages/BenchmarksPage/BenchmarksPage';
import { NewBenchmarkPage } from './pages/BenchmarksPage/NewBenchmarkPage';
import { BenchmarkDetailsPage } from './pages/BenchmarksPage/BenchmarkDetailsPage';
import { BenchmarkBreadcrumb } from './pages/BenchmarksPage/BenchmarkBreadcrumb';
import { DatasetBreadcrumb, DatasetDetailsPage } from './pages/DatasetDetailsPage/DatasetDetailsPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { EvaluationDetailsPage } from './pages/EvaluationDetailsPage';
import { ChapValidator } from './components/ChapValidator';
import { NewEvaluationPage } from './pages/NewEvaluationPage';
import { JobsPage } from './pages/JobsPage';
import { EvaluationComparePage } from './pages/EvaluationCompare';
import { GetStartedPage } from './pages/GetStartedPage';
import { ReadyToPredictPage } from './pages/ReadyToPredictPage';
import { ConfiguredModelDashboardPage } from './pages/ConfiguredModelDashboardPage';
import { ModelsPage } from './pages/ModelsPage';
import { DatasetsPage } from './pages/DatasetsPage';
import { NewDatasetPage } from './pages/NewDatasetPage';
import { NewConfiguredModelPage } from './pages/NewConfiguredModelPage';
import { SyncUrlWithGlobalShell } from './utils/syncUrlWithGlobalShell';
import { NewPredictionPage } from './pages/NewPredictionPage';
import { PredictionImportPage } from './pages/PredictionImportPage';
import { PredictionSignalReviewPage } from './pages/PredictionSignalReviewPage';
import { PredictionRunDetailsPage } from './pages/PredictionRunDetailsPage';
import { SignalsPage } from './pages/SignalsPage/SignalsPage';
import { PredictionActivityPage } from './pages/PredictionActivityPage';
import { GuidesPage } from './pages/GuidesPage';
import { GlossaryPage, LearnArticlePage, LearnIndexPage } from './pages/LearnPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

export type RouteHandle = {
    breadcrumb?: (match: UIMatch) => ReactNode;
    fullWidth?: boolean;
    /* whether to automatically collapse the sidebar when route is active */
    collapseSidebar?: boolean;
};

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: false,
        },
    },
});

const router = createHashRouter([
    {
        element: (
            <>
                <SyncUrlWithGlobalShell />
                <Layout />
            </>
        ),
        errorElement: <ErrorPage />,
        children: [
            {
                path: '/',
                element: <Navigate to="/dashboard" replace />,
            },
            {
                element: (
                    <RouteValidator>
                        <ChapValidator>
                            <InfoAboutReportingBugs />
                            <Dhis2VersionWarning />
                            <WarnAboutIncompatibleVersion />
                            <PageWrapper>
                                <Outlet />
                            </PageWrapper>
                        </ChapValidator>
                    </RouteValidator>
                ),
                errorElement: <ErrorPage />,
                children: [
                    {
                        path: '/dashboard',
                        element: <DashboardPage />,
                    },
                    {
                        path: '/guided',
                        element: <GuidedSetupLayout />,
                        children: [
                            // The layout opens the step that is waiting.
                            { index: true, element: null },
                            { path: 'data', element: <DataPage /> },
                            { path: 'evaluate', element: <EvaluatePage /> },
                            { path: 'model', element: <ChooseModelPage /> },
                            // Any other address opens the step that is waiting too.
                            { path: '*', element: null },
                        ],
                    },
                    {
                        path: '/evaluate',
                        handle: { breadcrumb: () => i18n.t('Evaluations') } satisfies RouteHandle,
                        children: [
                            {
                                index: true,
                                element: <EvaluationPage />,
                            },
                            {
                                path: 'compare',
                                handle: {
                                    breadcrumb: () => i18n.t('Compare evaluations'),
                                    fullWidth: true,
                                } satisfies RouteHandle,
                                element: <EvaluationComparePage />,
                            },
                            {
                                path: 'benchmarks',
                                handle: { breadcrumb: () => i18n.t('Benchmarks'), fullWidth: true } satisfies RouteHandle,
                                children: [
                                    { index: true, element: <BenchmarksPage /> },
                                    {
                                        path: 'new',
                                        element: <NewBenchmarkPage />,
                                        handle: { breadcrumb: () => i18n.t('New benchmark') } satisfies RouteHandle,
                                    },
                                    {
                                        path: ':specificationId',
                                        element: <BenchmarkDetailsPage />,
                                        handle: {
                                            breadcrumb: match => <BenchmarkBreadcrumb specificationId={Number(match.params.specificationId)} />,
                                        } satisfies RouteHandle,
                                    },
                                ],
                            },
                            { path: 'new', element: <Navigate to="/evaluate/from-dataset" replace /> },
                            {
                                path: 'from-dataset',
                                element: <NewEvaluationPage />,
                                handle: {
                                    breadcrumb: () => i18n.t('New evaluation'),
                                } satisfies RouteHandle,
                            },
                            {
                                path: ':evaluationId',
                                handle: {
                                    breadcrumb: () => i18n.t('Evaluation details'),
                                    collapseSidebar: true,
                                } satisfies RouteHandle,
                                element: <EvaluationDetailsPage />,
                            },
                        ],
                    },
                    {
                        path: '/datasets',
                        handle: { breadcrumb: () => i18n.t('Datasets') } satisfies RouteHandle,
                        children: [
                            { index: true, element: <DatasetsPage /> },
                            {
                                path: 'new',
                                element: <NewDatasetPage />,
                                handle: { breadcrumb: () => i18n.t('New dataset') } satisfies RouteHandle,
                            },
                            {
                                path: ':datasetId',
                                element: <DatasetDetailsPage />,
                                handle: {
                                    breadcrumb: match => <DatasetBreadcrumb datasetId={Number(match.params.datasetId)} />,
                                } satisfies RouteHandle,
                            },
                        ],
                    },
                    {
                        path: '/jobs',
                        element: <JobsPage />,
                    },
                    {
                        path: '/signals',
                        handle: { breadcrumb: () => i18n.t('Signal policies') } satisfies RouteHandle,
                        element: <SignalsPage />,
                    },
                    {
                        path: '/alerts',
                        element: <Navigate to="/signals" replace />,
                    },
                    {
                        path: '/predictions',
                        handle: { breadcrumb: () => i18n.t('Prediction setups') } satisfies RouteHandle,
                        children: [
                            {
                                index: true,
                                element: <ReadyToPredictPage />,
                            },
                            {
                                path: ':predictionSetupId',
                                handle: { breadcrumb: () => i18n.t('Prediction setup') } satisfies RouteHandle,
                                children: [
                                    {
                                        index: true,
                                        handle: {
                                            collapseSidebar: true,
                                        } satisfies RouteHandle,
                                        element: <ConfiguredModelDashboardPage />,
                                    },
                                    {
                                        path: 'new',
                                        handle: {
                                            breadcrumb: () => i18n.t('Run prediction'),
                                            collapseSidebar: true,
                                        } satisfies RouteHandle,
                                        element: <NewPredictionPage />,
                                    },
                                    {
                                        path: 'runs/:predictionId',
                                        handle: {
                                            breadcrumb: () => i18n.t('Prediction details'),
                                            collapseSidebar: true,
                                        } satisfies RouteHandle,
                                        children: [
                                            {
                                                index: true,
                                                handle: {
                                                    fullWidth: true,
                                                } satisfies RouteHandle,
                                                element: <PredictionRunDetailsPage />,
                                            },
                                            {
                                                path: 'import',
                                                handle: {
                                                    breadcrumb: () => i18n.t('Import prediction'),
                                                } satisfies RouteHandle,
                                                element: <PredictionImportPage />,
                                            },
                                            {
                                                path: 'signals',
                                                handle: {
                                                    breadcrumb: () => i18n.t('Review signals'),
                                                } satisfies RouteHandle,
                                                element: <PredictionSignalReviewPage />,
                                            },
                                        ],
                                    },
                                    {
                                        path: 'activity',
                                        handle: {
                                            breadcrumb: () => i18n.t('Activity'),
                                            collapseSidebar: true,
                                        } satisfies RouteHandle,
                                        element: <PredictionActivityPage />,
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        path: '/models',
                        handle: { breadcrumb: () => i18n.t('Models') } satisfies RouteHandle,
                        children: [
                            {
                                index: true,
                                element: <ModelsPage />,
                            },
                            {
                                path: 'new',
                                element: <NewConfiguredModelPage />,
                                handle: {
                                    breadcrumb: () => i18n.t('New model'),
                                    collapseSidebar: true,
                                } satisfies RouteHandle,
                            },
                        ],
                    },
                ],
            },
            {
                path: '/settings',
                handle: {
                    collapseSidebar: true,
                    fullWidth: true,
                } satisfies RouteHandle,
                element: <SettingsLayout />,
                children: [
                    {
                        index: true,
                        element: <GeneralSettings />,
                    },
                    {
                        path: 'modeling-defaults',
                        element: <ModelingDefaults />,
                    },
                    {
                        path: 'data-pruning',
                        element: <DataPruningCard />,
                    },
                    {
                        path: 'experimental',
                        element: <ExperimentalSettings />,
                    },
                ],
            },
            {
                path: '/get-started',
                handle: {
                    collapseSidebar: true,
                } satisfies RouteHandle,
                element: <GetStartedPage />,
            },
            {
                path: '/learn',
                element: (
                    <PageWrapper>
                        <Outlet />
                    </PageWrapper>
                ),
                handle: { breadcrumb: () => i18n.t('Learn') } satisfies RouteHandle,
                children: [
                    { index: true, element: <LearnIndexPage /> },
                    {
                        path: 'glossary',
                        element: <GlossaryPage />,
                        handle: { breadcrumb: () => i18n.t('Glossary') } satisfies RouteHandle,
                    },
                    { path: ':articleId', element: <LearnArticlePage /> },
                ],
            },
            {
                path: '/guides',
                element: <GuidesPage />,
                handle: {
                    collapseSidebar: true,
                } satisfies RouteHandle,
                children: [
                    { index: true },
                    { path: ':guideSlug' },
                ],
            },
        ],
    },
]);

const userSettingsQuery = { userSettings: { resource: 'userSettings' } };

const App = () => {
    // The app shell has already loaded user settings; this reads its cache.
    const { data, loading } = useDataQuery<{ userSettings: { keyUiLocale?: string } }>(userSettingsQuery);
    const locale = loading ? undefined : data?.userSettings.keyUiLocale || 'en';
    return (
        <>
            <QueryClientProvider client={queryClient}>
                <CssReset />
                <CssVariables theme spacers colors elevations />
                <SetChapUrl locale={locale}>
                    <RouterProvider router={router} />
                </SetChapUrl>
                <ReactQueryDevtools position="bottom-right" />
            </QueryClientProvider>
        </>
    );
};

export default App;
