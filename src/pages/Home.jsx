import React from 'react';
import MainLayout from '../layouts/MainLayout';
import HeroSection from '../components/home/HeroSection';
import FeaturesSection from '../components/home/FeaturesSection';
import WorkflowSection from '../components/home/WorkflowSection';
import TechStackSection from '../components/home/TechStackSection';
import DemoSection from '../components/home/DemoSection';
import FAQSection from '../components/home/FAQSection';

export const Home = () => {
  return (
    <MainLayout>
      <HeroSection />
      <FeaturesSection />
      <WorkflowSection />
      <TechStackSection />
      <DemoSection />
      <FAQSection />
    </MainLayout>
  );
};

export default Home;
