import { MotionConfig } from 'motion/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { seo } from './content/site';
import { Layout } from './components/Layout';
import { PageTransitionProvider } from './components/PageTransition';
import { BookingProvider } from './context/BookingContext';
import { AboutPage } from './pages/AboutPage';
import { BlogIndexPage } from './pages/BlogIndexPage';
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
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <PageTransitionProvider>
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
              <Route path="/blog" element={<BlogIndexPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route
                path="/privacy-policy"
                element={
                  <PolicyPage
                    policyName="Privacy Policy"
                    metaTitle={seo.privacy.title}
                    metaDescription={seo.privacy.description}
                    officialUrl="https://skinserenityandwellness.com/privacy-policy"
                  />
                }
              />
              <Route
                path="/terms"
                element={
                  <PolicyPage
                    policyName="Terms and Conditions"
                    metaTitle={seo.terms.title}
                    metaDescription={seo.terms.description}
                    officialUrl="https://skinserenityandwellness.com/terms-and-conditions"
                  />
                }
              />
              <Route
                path="/cancellation-policy"
                element={
                  <PolicyPage
                    policyName="Cancellation Policy"
                    metaTitle={seo.cancellation.title}
                    metaDescription={seo.cancellation.description}
                    officialUrl="https://skinserenityandwellness.com/cancellation-policy"
                  />
                }
              />
              <Route
                path="/hipaa"
                element={
                  <PolicyPage
                    policyName="HIPAA Notice"
                    metaTitle={seo.hipaa.title}
                    metaDescription={seo.hipaa.description}
                    officialUrl="https://skinserenityandwellness.com/hipaa-notice"
                  />
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
            </Routes>
          </BookingProvider>
        </PageTransitionProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
