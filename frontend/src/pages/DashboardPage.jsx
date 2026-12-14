import { useNavigate } from "react-router";
import { useUser } from "@clerk/clerk-react";
import { useState } from "react";
import { useActiveSessions, useCreateSession, useMyRecentSessions } from "../hooks/useSessions";

import Navbar from "../components/Navbar";
import WelcomeSection from "../components/WelcomeSection";
import StatsCards from "../components/StatsCards";
import ActiveSessions from "../components/ActiveSessions";
import RecentSessions from "../components/RecentSessions";
import CreateSessionModal from "../components/CreateSessionModal";

const INITIAL_ROOM_CONFIG = {
  mode: "custom",
  problem: "",
  difficulty: "Medium",
  customTitle: "",
  customPrompt: "",
};

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [roomConfig, setRoomConfig] = useState(INITIAL_ROOM_CONFIG);

  const createSessionMutation = useCreateSession();

  const { data: activeSessionsData, isLoading: loadingActiveSessions } = useActiveSessions();
  const { data: recentSessionsData, isLoading: loadingRecentSessions } = useMyRecentSessions();

  const handleCreateRoom = () => {
    const isCustom = roomConfig.mode === "custom";
    if (!isCustom && (!roomConfig.problem || !roomConfig.difficulty)) return;

    const payload = isCustom
      ? {
          problem: roomConfig.customTitle.trim() || "Live Interview Room",
          difficulty: (roomConfig.difficulty || "medium").toLowerCase(),
          customQuestion: {
            title: roomConfig.customTitle.trim(),
            prompt: roomConfig.customPrompt.trim(),
          },
        }
      : {
          problem: roomConfig.problem,
          difficulty: roomConfig.difficulty.toLowerCase(),
        };

    createSessionMutation.mutate(payload, {
      onSuccess: (data) => {
        setShowCreateModal(false);
        setRoomConfig(INITIAL_ROOM_CONFIG);
        navigate(`/session/${data.session._id}`);
      },
    });
  };

  const activeSessions = activeSessionsData?.sessions || [];
  const recentSessions = recentSessionsData?.sessions || [];

  const isUserInSession = (session) => {
    if (!user?.id) return false;

    return session.host?.clerkId === user.id || session.participant?.clerkId === user.id;
  };

  return (
    <>
      <div className="min-h-screen cv-grid-bg text-[#e6edf7]">
        <Navbar />
        <WelcomeSection onCreateSession={() => setShowCreateModal(true)} />

        {/* Command Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-4">
              <StatsCards
                activeSessionsCount={activeSessions.length}
                recentSessionsCount={recentSessions.length}
              />
            </div>
            <div className="lg:col-span-8">
              <ActiveSessions
                sessions={activeSessions}
                isLoading={loadingActiveSessions}
                isUserInSession={isUserInSession}
              />
            </div>
          </div>

          <RecentSessions sessions={recentSessions} isLoading={loadingRecentSessions} />
        </div>
      </div>

      <CreateSessionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        roomConfig={roomConfig}
        setRoomConfig={setRoomConfig}
        onCreateRoom={handleCreateRoom}
        isCreating={createSessionMutation.isPending}
      />
    </>
  );
}

export default DashboardPage;
