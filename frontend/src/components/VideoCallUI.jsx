import {
  CallControls,
  CallingState,
  SpeakerLayout,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { Loader2Icon, MessageSquareIcon, UsersIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Channel, Chat, MessageComposer, MessageList, Thread, Window } from "stream-chat-react";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import "stream-chat-react/dist/css/index.css";

function VideoCallUI({ chatClient, channel }) {
  const navigate = useNavigate();
  const { useCallCallingState, useParticipantCount } = useCallStateHooks();
  const callingState = useCallCallingState();
  const participantCount = useParticipantCount();
  const [isChatOpen, setIsChatOpen] = useState(false);

  if (callingState === CallingState.JOINING) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="cv-surface rounded-2xl p-8 text-center">
          <Loader2Icon className="size-10 mx-auto animate-spin text-[#10f4a8] mb-3" />
          <p className="text-base font-semibold text-white">Joining call...</p>
          <p className="text-xs font-mono text-slate-400 mt-1">Syncing audio & video tracks</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-3 relative str-video">
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        {/* Participants HUD bar and Chat Toggle */}
        <div className="flex items-center justify-between gap-2 bg-[#0d111a] border border-white/[0.08] px-4 py-2.5 rounded-xl">
          <div className="flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-[#10f4a8] animate-pulse" />
            <UsersIcon className="size-4 text-[#10f4a8]" />
            <span className="font-mono text-xs sm:text-sm font-semibold text-slate-200">
              {participantCount} {participantCount === 1 ? "participant" : "participants"}
            </span>
          </div>

          {chatClient && channel && (
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 border transition-all ${
                isChatOpen
                  ? "bg-[#10f4a8]/15 text-[#10f4a8] border-[#10f4a8]/35"
                  : "bg-[#07090e] text-slate-300 border-white/[0.08] hover:border-white/20"
              }`}
              title={isChatOpen ? "Hide chat" : "Show chat"}
            >
              <MessageSquareIcon className="size-3.5" />
              <span>Chat</span>
            </button>
          )}
        </div>

        {/* Video Stage */}
        <div className="flex-1 bg-[#0b0f17] border border-white/[0.08] rounded-xl overflow-hidden relative">
          <SpeakerLayout />
        </div>

        {/* Call Controls */}
        <div className="bg-[#0d111a] border border-white/[0.08] p-2.5 rounded-xl flex justify-center">
          <CallControls onLeave={() => navigate("/dashboard")} />
        </div>
      </div>

      {/* CHAT SECTION */}
      {chatClient && channel && (
        <div
          className={`flex flex-col rounded-xl border border-white/[0.08] overflow-hidden bg-[#0b0f17] transition-all duration-300 ease-in-out ${
            isChatOpen ? "w-80 opacity-100" : "w-0 opacity-0 border-0"
          }`}
        >
          {isChatOpen && (
            <>
              <div className="bg-[#0d111a] px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#38bdf8]" />
                  <h3 className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
                    Session Chat
                  </h3>
                </div>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="text-slate-400 hover:text-white transition-colors"
                  title="Close chat"
                >
                  <XIcon className="size-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden stream-chat-dark">
                <Chat client={chatClient} theme="str-chat__theme-dark">
                  <Channel channel={channel}>
                    <Window>
                      <MessageList />
                      <MessageComposer />
                    </Window>
                    <Thread />
                  </Channel>
                </Chat>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default VideoCallUI;
