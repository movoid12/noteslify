import { useSession } from '~/lib/clients';

export const useAppSession = () => {
  const { data, isPending, error, refetch } = useSession();

  return {
    session: data ?? null,
    user: data?.user ?? null,
    isPending,
    error,
    refetch,
  };
};
