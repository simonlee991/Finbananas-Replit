import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useBaseCurrency() {
    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me()
    });

    const { data: settings = [], isLoading } = useQuery({
        queryKey: ['userSettings', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return base44.entities.UserSettings.filter({ created_by: user.email });
        },
        enabled: !!user?.email
    });

    const baseCurrency = settings.length > 0 ? settings[0].base_currency : "SGD";
    
    return { baseCurrency, isLoading };
}