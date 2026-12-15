import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { vagaro } from './content/site';
import { Layout } from './components/Layout';
import { BookingProvider } from './context/BookingContext';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PolicyPage } from './pages/PolicyPage';
import { TreatmentCategoryPage } from './pages/TreatmentCategoryPage';
import { TreatmentDetailPage } from './pages/TreatmentDetailPage';
import { TreatmentsPage } from './pages/TreatmentsPage';
import { VipProgramPage } from './pages/VipProgramPage';

export default function App() {
  useEffect(() => {
    if (import.meta.env.DEV && vagaro.enabled) {
      console.warn(
        'Vagaro links are on. Confirm the account belongs to the Brooklyn clinic.'
      );
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <BookingProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />

              <Route path="/treatments" element={<TreatmentsPage />} />
              <Route
                path="/treatments/:category"
                element={<TreatmentCategoryPage />}
              />
              <Route
                path="/treatments/:category/:slug"
                element={<TreatmentDetailPage />}
              />

              <Route path="/vip-program" element={<VipProgramPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route
                path="/privacy-policy"
                element={<PolicyPage policyId="privacy" />}
              />
              <Route path="/terms" element={<PolicyPage policyId="terms" />} />
              <Route
                path="/cancellation-policy"
                element={<PolicyPage policyId="cancellation" />}
              />
              <Route path="/hipaa" element={<PolicyPage policyId="hipaa" />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BookingProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
