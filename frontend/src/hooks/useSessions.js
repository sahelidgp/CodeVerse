import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { sessionApi } from "../api/sessions";

export const useCreateSession = () => {
  const queryClient = useQueryClient();

  const result = useMutation({
    mutationKey: ["createSession"],
    mutationFn: sessionApi.createSession,
    onSuccess: (data) => {
      toast.success("Interview room created!");
      if (data?.streamWarning) {
        toast(data.streamWarning, { icon: "⚠️" });
      }
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
    },
    onError: (error) => toast.error(error.response?.data?.message || "Failed to create room"),
  });

  return result;
};

export const useActiveSessions = () => {
  const result = useQuery({
    queryKey: ["activeSessions"],
    queryFn: sessionApi.getActiveSessions,
    refetchInterval: 5000,
  });

  return result;
};

export const useMyRecentSessions = () => {
  const result = useQuery({
    queryKey: ["myRecentSessions"],
    queryFn: sessionApi.getMyRecentSessions,
  });

  return result;
};

export const useSessionById = (id) => {
  const result = useQuery({
    queryKey: ["session", id],
    queryFn: () => sessionApi.getSessionById(id),
    enabled: !!id,
    refetchInterval: 2500, // poll every 2.5s so interviewee gets live questions and session status fast
  });

  return result;
};

export const useUpdateSessionQuestion = () => {
  const queryClient = useQueryClient();

  const result = useMutation({
    mutationKey: ["updateSessionQuestion"],
    mutationFn: sessionApi.updateSessionQuestion,
    onSuccess: (data, variables) => {
      queryClient.setQueryData(["session", variables.id], data);
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      toast.success("Question pushed to interviewee!");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to submit question"),
  });

  return result;
};

export const useJoinSession = () => {
  const result = useMutation({
    mutationKey: ["joinSession"],
    mutationFn: sessionApi.joinSession,
    onSuccess: () => toast.success("Joined session successfully!"),
    onError: (error) => toast.error(error.response?.data?.message || "Failed to join session"),
  });

  return result;
};

export const useEndSession = () => {
  const result = useMutation({
    mutationKey: ["endSession"],
    mutationFn: sessionApi.endSession,
    onSuccess: () => toast.success("Session ended successfully!"),
    onError: (error) => toast.error(error.response?.data?.message || "Failed to end session"),
  });

  return result;
};
