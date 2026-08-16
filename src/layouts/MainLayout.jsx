import React, { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Modal from '../components/common/Modal';
import { exampleThumbnails } from '../data/thumbnailsData';

export const MainLayout = ({ children }) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  const handleOpenPreview = (imgUrl, title) => {
    const idx = exampleThumbnails.findIndex((t) => t.src === imgUrl);
    if (idx !== -1) {
      setPreviewIndex(idx);
    } else {
      setPreviewIndex(0);
    }
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
  };

  // Pass preview handler down to children if needed
  const childrenWithProps = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, { onOpenPreview: handleOpenPreview });
    }
    return child;
  });

  return (
    <div className="min-h-screen bg-bg-deep text-white relative font-sans flex flex-col justify-between selection:bg-accent-purple selection:text-white">
      {/* Background Animated Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-mesh">
        <div className="blob blob-purple w-[800px] h-[800px] top-[-20%] left-[-10%] animate-pulse-glow"></div>
        <div
          className="blob blob-blue w-[600px] h-[600px] bottom-[-10%] right-[-10%] animate-pulse-glow"
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className="blob blob-pink w-[500px] h-[500px] top-[40%] left-[60%] animate-pulse-glow"
          style={{ animationDelay: '4s' }}
        ></div>
      </div>

      <Navbar />

      <main className="flex-grow z-10 relative">{childrenWithProps}</main>

      <Footer />

      <Modal
        isOpen={isPreviewOpen}
        onClose={handleClosePreview}
        gallery={exampleThumbnails}
        currentIndex={previewIndex}
        onNavigate={(idx) => setPreviewIndex(idx)}
      />
    </div>
  );
};

export default MainLayout;
