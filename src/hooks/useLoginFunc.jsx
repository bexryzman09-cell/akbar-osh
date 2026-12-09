
import { useMutation } from "@tanstack/react-query";
import { loginFunc } from "../func/loginFunc";

export const useLoginFunc = () => {
    const mutation = useMutation({
        mutationKey: ["login"],
        mutationFn: loginFunc,

        onSuccess: (data) => {
            console.log("Login success:", data);
        },

        onError: (error) => {
            console.error("Login error:", error);
        }
    });

    return {
        ...mutation,
        mutate: mutation.mutate,
        mutateAsync: mutation.mutateAsync
    };
};
