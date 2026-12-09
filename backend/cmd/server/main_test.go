package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestCORSMiddleware(t *testing.T) {
	const allowedOrigin = "http://localhost:5173"

	tests := []struct {
		name          string
		method        string
		origin        string
		wantStatus    int
		wantOrigin    string
		wantForwarded bool
	}{
		{
			"allowed origin POST",
			http.MethodPost,
			allowedOrigin,
			http.StatusOK,
			allowedOrigin,
			true,
		},
		{
			"allowed origin GET",
			http.MethodGet,
			allowedOrigin,
			http.StatusOK,
			allowedOrigin,
			true,
		},
		{
			"allowed preflight",
			http.MethodOptions,
			allowedOrigin,
			http.StatusNoContent,
			allowedOrigin,
			false,
		},
		{
			"disallowed preflight",
			http.MethodOptions,
			"http://untrusted.example",
			http.StatusForbidden,
			"",
			false,
		},
		{
			"disallowed origin POST",
			http.MethodPost,
			"http://untrusted.example",
			http.StatusOK,
			"",
			true,
		},
		{
			"request without origin",
			http.MethodPost,
			"",
			http.StatusOK,
			"",
			true,
		},
		{
			"preflight without origin",
			http.MethodOptions,
			"",
			http.StatusForbidden,
			"",
			false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			forwarded := false

			next := http.HandlerFunc(
				func(w http.ResponseWriter, r *http.Request) {
					forwarded = true
					w.WriteHeader(http.StatusOK)
				},
			)

			middleware := corsMiddleware(next, allowedOrigin)

			request := httptest.NewRequest(
				tt.method,
				"/api/calculate",
				nil,
			)

			if tt.origin != "" {
				request.Header.Set("Origin", tt.origin)
			}

			if tt.method == http.MethodOptions {
				request.Header.Set(
					"Access-Control-Request-Method", "POST",
				)
				request.Header.Set(
					"Access-Control-Request-Headers", "Content-Type",
				)
			}

			recorder := httptest.NewRecorder()

			middleware.ServeHTTP(recorder, request)

			if recorder.Code != tt.wantStatus {
				t.Errorf("status = %d, want %d",
					recorder.Code, tt.wantStatus)
			}

			gotOrigin := recorder.Header().Get(
				"Access-Control-Allow-Origin",
			)

			if gotOrigin != tt.wantOrigin {
				t.Errorf("allowed origin = %q, want %q",
					gotOrigin, tt.wantOrigin)
			}

			if forwarded != tt.wantForwarded {
				t.Errorf("forwarded = %v, want %v",
					forwarded, tt.wantForwarded)
			}

			if got := recorder.Header().Get("Vary"); got != "Origin" {
				t.Errorf("Vary header = %q, want Origin", got)
			}

			if tt.wantOrigin != "" {
				if got := recorder.Header().Get("Access-Control-Allow-Methods"); got != "GET, POST, OPTIONS" {
					t.Errorf("unexpected allowed methods: %q", got)
				}

				if got := recorder.Header().Get("Access-Control-Allow-Headers"); got != "Content-Type" {
					t.Errorf("unexpected allowed headers: %q", got)
				}
			}

		})
	}
}

func TestEnvOrDefault(t *testing.T) {
	t.Run("configured value", func(t *testing.T) {
		t.Setenv("PORT", "9090")

		if got := envOrDefault("PORT", "8080"); got != "9090" {
			t.Errorf("port = %q, want 9090", got)
		}
	})

	t.Run("default value", func(t *testing.T) {
		t.Setenv("PORT", "")

		if got := envOrDefault("PORT", "8080"); got != "8080" {
			t.Errorf("port = %q, want 8080", got)
		}
	})
}

func TestNewServerConfiguration(t *testing.T) {
	server := newServer("9090", "http://localhost:5173")

	if server.Addr != ":9090" {
		t.Errorf("server address = %q, want :9090", server.Addr)
	}

	if server.Handler == nil {
		t.Fatal("server handler must not be nil")
	}

	if server.ReadHeaderTimeout != 5*time.Second {
		t.Error("unexpected read header timeout")
	}

	if server.ReadTimeout != 10*time.Second {
		t.Error("unexpected read timeout")
	}

	if server.WriteTimeout != 10*time.Second {
		t.Error("unexpected write timeout")
	}

	if server.IdleTimeout != 60*time.Second {
		t.Error("unexpected idle timeout")
	}
}

func TestNewServerRoutes(t *testing.T) {
	const origin = "http://localhost:5173"

	server := newServer("8080", origin)

	t.Run("health route", func(t *testing.T) {
		request := httptest.NewRequest(
			http.MethodGet, "/api/health", nil,
		)

		recorder := httptest.NewRecorder()

		server.Handler.ServeHTTP(recorder, request)

		if recorder.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", recorder.Code)
		}

		var response struct {
			Status string `json:"status"`
		}

		if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
			t.Fatalf("invalid JSON response: %v", err)
		}

		if response.Status != "ok" {
			t.Errorf("health status = %q, want ok", response.Status)
		}
	})

	t.Run("calculate route", func(t *testing.T) {
		request := httptest.NewRequest(
			http.MethodPost,
			"/api/calculate",
			strings.NewReader(`{"operation":"add","a":10,"b":5}`),
		)

		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Origin", origin)

		recorder := httptest.NewRecorder()

		server.Handler.ServeHTTP(recorder, request)

		if recorder.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", recorder.Code)
		}

		var response struct {
			Result *float64 `json:"result"`
		}

		if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
			t.Fatalf("invalid JSON response: %v", err)
		}

		if response.Result == nil || *response.Result != 15 {
			t.Error("expected calculation result of 15")
		}

		if got := recorder.Header().Get("Access-Control-Allow-Origin"); got != origin {
			t.Errorf("CORS origin = %q, want %q", got, origin)
		}
	})

	t.Run("unknown route", func(t *testing.T) {
		request := httptest.NewRequest(
			http.MethodGet, "/api/unknown", nil,
		)

		recorder := httptest.NewRecorder()

		server.Handler.ServeHTTP(recorder, request)

		if recorder.Code != http.StatusNotFound {
			t.Errorf("status = %d, want 404", recorder.Code)
		}
	})
}
