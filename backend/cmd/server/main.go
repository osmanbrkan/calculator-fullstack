package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"sezzle-calculator/backend/internal/handler"
)

func main() {
	port := envOrDefault("PORT", "8080")
	allowedOrigin := envOrDefault(
		"ALLOWED_ORIGIN",
		"http://localhost:5173",
	)

	server := newServer(port, allowedOrigin)

	log.Printf("Sezzle Calculator API running on port %s", port)

	if err := server.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}

// envOrDefault returns an environment variable or its fallback value.
func envOrDefault(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}

	return fallback
}

// newServer configures the HTTP server without starting it.
func newServer(port, allowedOrigin string) *http.Server {
	mux := http.NewServeMux()

	mux.HandleFunc("/api/health", handler.Health)
	mux.HandleFunc("/api/calculate", handler.Calculate)

	return &http.Server{
		Addr:              ":" + port,
		Handler:           corsMiddleware(mux, allowedOrigin),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}
}

// corsMiddleware allows requests from the configured frontend origin.
func corsMiddleware(next http.Handler, allowedOrigin string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")

		w.Header().Add("Vary", "Origin")

		if origin == allowedOrigin {
			w.Header().Set("Access-Control-Allow-Origin", allowedOrigin)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		}

		if r.Method == http.MethodOptions {
			if origin != allowedOrigin {
				w.WriteHeader(http.StatusForbidden)
				return
			}

			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
