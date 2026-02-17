import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { getUsageToken } from '../lib/usage/usageToken';
import type { Usage } from '../backend';

export function useUsage() {
  const { actor, isFetching: actorFetching } = useActor();
  const queryClient = useQueryClient();
  const usageToken = getUsageToken();

  const usageQuery = useQuery<Usage>({
    queryKey: ['usage', usageToken],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUsage(usageToken);
    },
    enabled: !!actor && !actorFetching,
  });

  const consumeMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      const success = await actor.checkAndConsumeUpload(usageToken);
      if (!success) throw new Error('Usage limit reached');
      return success;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usage', usageToken] });
    },
  });

  const canUse = async (): Promise<boolean> => {
    if (!usageQuery.data) return false;
    return usageQuery.data.hasPremium || Number(usageQuery.data.remainingFreeUploads) > 0;
  };

  const consumeUsage = async () => {
    await consumeMutation.mutateAsync();
  };

  return {
    usage: usageQuery.data,
    isPremium: usageQuery.data?.hasPremium || false,
    canUse,
    consumeUsage,
    isLoading: usageQuery.isLoading || actorFetching,
  };
}
