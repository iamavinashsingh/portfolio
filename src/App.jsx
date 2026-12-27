import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./components/layout/Layout";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { lazyWithRetry } from "./utils/lazyWithRetry";

const ProjectsPage = lazyWithRetry(() => import("./pages/ProjectsPage"));
const ProjectDetailsPage = lazyWithRetry(() =>
  import("./pages/ProjectDetailsPage")
);
const AboutPage = lazyWithRetry(() => import("./pages/AboutPage"));
const ContactPage = lazyWithRetry(() => import("./pages/ContactPage"));
const LabPage = lazyWithRetry(() => import("./pages/LabPage"));
const NotFoundPage = lazyWithRetry(() => import("./pages/NotFoundPage"));

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/lab" element={<LabPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
