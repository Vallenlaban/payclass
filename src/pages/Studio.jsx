import React, { useState } from 'react';
import StudioLayout from '../layouts/StudioLayout';
import OverviewCards from '../components/studio/OverviewCards';
import TitleIntelligence from '../components/studio/TitleIntelligence';
import ThumbnailStudio from '../components/studio/ThumbnailStudio';

export const Studio = () => {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <StudioLayout activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'home' && <OverviewCards onSelectTab={setActiveTab} />}
      {activeTab === 'title' && <TitleIntelligence />}
      {activeTab === 'thumbnail' && <ThumbnailStudio />}
    </StudioLayout>
  );
};

export default Studio;
