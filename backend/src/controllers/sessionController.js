import { chatClient, streamClient } from "../lib/stream.js";
import Session from "../models/Session.js";

const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

export async function createSession(req, res) {
  try {
    const { problem, difficulty, customQuestion } = req.body;
    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    const normalizedTitle = customQuestion?.title?.trim() || "";
    const normalizedPrompt = customQuestion?.prompt?.trim() || "";
    const resolvedProblem = problem?.trim() || normalizedTitle || "Live Interview Room";
    const resolvedDifficulty = VALID_DIFFICULTIES.has(difficulty?.toLowerCase())
      ? difficulty.toLowerCase()
      : "medium";

    // generate a unique call id for stream video
    const callId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // create session in db
    const session = await Session.create({
      problem: resolvedProblem,
      difficulty: resolvedDifficulty,
      customQuestion: {
        title: normalizedTitle,
        prompt: normalizedPrompt,
        updatedAt: normalizedPrompt ? new Date() : null,
      },
      host: userId,
      callId,
    });

    // create stream video call
    await streamClient.video.call("default", callId).getOrCreate({
      data: {
        created_by_id: clerkId,
        custom: {
          problem: resolvedProblem,
          difficulty: resolvedDifficulty,
          sessionId: session._id.toString(),
        },
      },
    });

    // chat messaging
    const channel = chatClient.channel("messaging", callId, {
      name: `${resolvedProblem} Session`,
      created_by_id: clerkId,
      members: [clerkId],
    });

    await channel.create();

    res.status(201).json({ session });
  } catch (error) {
    console.log("Error in createSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function updateSessionQuestion(req, res) {
  try {
    const { id } = req.params;
    const { title, prompt, difficulty } = req.body;
    const userId = req.user._id;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ message: "Question prompt is required" });
    }

    const session = await Session.findById(id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Only the interviewer can post questions" });
    }

    if (session.status !== "active") {
      return res.status(400).json({ message: "Cannot update a completed session" });
    }

    const cleanTitle = title?.trim() || "";
    const cleanPrompt = prompt.trim();

    session.customQuestion = {
      title: cleanTitle,
      prompt: cleanPrompt,
      updatedAt: new Date(),
    };

    if (cleanTitle) {
      session.problem = cleanTitle;
    }

    if (difficulty && VALID_DIFFICULTIES.has(difficulty.toLowerCase())) {
      session.difficulty = difficulty.toLowerCase();
    }

    await session.save();

    const populatedSession = await Session.findById(id)
      .populate("host", "name email profileImage clerkId")
      .populate("participant", "name email profileImage clerkId");

    res.status(200).json({ session: populatedSession });
  } catch (error) {
    console.log("Error in updateSessionQuestion controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getActiveSessions(_, res) {
  try {
    const sessions = await Session.find({ status: "active" })
      .populate("host", "name profileImage email clerkId")
      .populate("participant", "name profileImage email clerkId")
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ sessions });
  } catch (error) {
    console.log("Error in getActiveSessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getMyRecentSessions(req, res) {
  try {
    const userId = req.user._id;

    // get sessions where user is either host or participant
    const sessions = await Session.find({
      status: "completed",
      $or: [{ host: userId }, { participant: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ sessions });
  } catch (error) {
    console.log("Error in getMyRecentSessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getSessionById(req, res) {
  try {
    const { id } = req.params;

    const session = await Session.findById(id)
      .populate("host", "name email profileImage clerkId")
      .populate("participant", "name email profileImage clerkId");

    if (!session) return res.status(404).json({ message: "Session not found" });

    res.status(200).json({ session });
  } catch (error) {
    console.log("Error in getSessionById controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function joinSession(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    const session = await Session.findById(id);

    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.status !== "active") {
      return res.status(400).json({ message: "Cannot join a completed session" });
    }

    if (session.host.toString() === userId.toString()) {
      return res.status(400).json({ message: "Host cannot join their own session as participant" });
    }

    // check if session is already full - has a participant
    if (session.participant) return res.status(409).json({ message: "Session is full" });

    session.participant = userId;
    await session.save();

    const channel = chatClient.channel("messaging", session.callId);
    await channel.addMembers([clerkId]);

    res.status(200).json({ session });
  } catch (error) {
    console.log("Error in joinSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function endSession(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(id);

    if (!session) return res.status(404).json({ message: "Session not found" });

    // check if user is the host
    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Only the host can end the session" });
    }

    // check if session is already completed
    if (session.status === "completed") {
      return res.status(400).json({ message: "Session is already completed" });
    }

    // delete stream video call
    const call = streamClient.video.call("default", session.callId);
    await call.delete({ hard: true });

    // delete stream chat channel
    const channel = chatClient.channel("messaging", session.callId);
    await channel.delete();

    session.status = "completed";
    await session.save();

    res.status(200).json({ session, message: "Session ended successfully" });
  } catch (error) {
    console.log("Error in endSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
