import { AnimatePresence, motion } from 'framer-motion';
import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { Sidebar } from '@/components/layout/Sidebar';
import { HomePage } from '@/components/pages/HomePage';
import { OverviewPage } from '@/components/pages/OverviewPage';
import { ManifestPage } from '@/components/pages/ManifestPage';
import { RestraintsPage } from '@/components/pages/RestraintsPage';
import { ModelsPage } from '@/components/pages/ModelsPage';
import { TextKeysPage } from '@/components/pages/TextKeysPage';
import { ModSettingsPage } from '@/components/pages/ModSettingsPage';
import { AssetsPage } from '@/components/pages/AssetsPage';
import { PreviewPage } from '@/components/pages/PreviewPage';
import { ExportPage } from '@/components/pages/ExportPage';
import { LauncherPage } from '@/components/pages/LauncherPage';
import { AtlasPackerPage } from '@/components/pages/AtlasPackerPage';
import { AppHeader } from '@/components/layout/AppHeader';
import { TitleBar } from '@/components/layout/TitleBar';
import { useEditorStore } from '@/store/editorStore';

const pageMap = {
  overview: OverviewPage,
  manifest: ManifestPage,
  restraints: RestraintsPage,
  models: ModelsPage,
  textkeys: TextKeysPage,
  settings: ModSettingsPage,
  assets: AssetsPage,
  atlaspacker: AtlasPackerPage,
  preview: PreviewPage,
  export: ExportPage,
  launcher: LauncherPage,
} as const;

export default function App() {
  const { currentView, activeProjectId } = useEditorStore();
  const standaloneTools = currentView === 'atlaspacker';
  const isHome = currentView === 'home' || (!activeProjectId && !standaloneTools);
  const PageComponent = !isHome ? pageMap[currentView as keyof typeof pageMap] : null;
  const showSidebar = !isHome && activeProjectId;

  return (
    <div className="relative h-screen flex flex-col overflow-hidden">
      <AnimatedBackground />
      <div className="noise-overlay" />

      <TitleBar />
      <AppHeader />

      <div className="flex flex-1 overflow-hidden">
        {!isHome && showSidebar && <Sidebar />}

        <main className="flex-1 relative z-10 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {isHome ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 overflow-hidden"
            >
              <HomePage />
            </motion.div>
          ) : PageComponent ? (
            <motion.div
              key={currentView}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 overflow-hidden"
            >
              <PageComponent />
            </motion.div>
          ) : null}
        </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
