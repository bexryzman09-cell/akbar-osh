
import { useMutation } from "@tanstack/react-query";
import { registerFunc } from "../func/registerFunc";

export const useRegisterFunc = () => {

  const mutation = useMutation({
    mutationKey: ["register"],

    mutationFn: registerFunc,

    onSuccess: (data) => {
      console.log("Register success:", data);
    },

    onError: (error) => {
      console.error("Register error:", error);
    }
  });

  return {
    ...mutation
  };
};
