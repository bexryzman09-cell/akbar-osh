
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/polish.css";
import { BrowserRouter } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider
} from "@tanstack/react-query";

import { Toaster } from "sonner";


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false
    },
    mutations: {
      retry: 0
    }
  }
});

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster
          position="top-center"
          theme="dark"
          toastOptions={{
            style: {
              background: "#171213",
              color: "#fbf3e4",
              border: "1px solid rgba(212,165,72,.3)",
              borderRadius: "14px",
              boxShadow: "0 10px 30px rgba(0,0,0,.5)",
              fontSize: "14px",
            },
          }}
        />

        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
