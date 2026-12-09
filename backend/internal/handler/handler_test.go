package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCalculateSuccess(t *testing.T) {
	tests := []struct {
		name string
		body string
		want float64
	}{
		{"addition", `{"operation":"add","a":12,"b":8}`, 20},
		{"subtraction", `{"operation":"subtract","a":10,"b":15}`, -5},
		{"multiplication", `{"operation":"multiply","a":7,"b":8}`, 56},
		{"division", `{"operation":"divide","a":10,"b":4}`, 2.5},
		{"power", `{"operation":"power","a":2,"b":3}`, 8},
		{"square root", `{"operation":"sqrt","a":81}`, 9},
		{"percentage", `{"operation":"percentage","a":25}`, 0.25},
		{"zero operand", `{"operation":"add","a":0,"b":5}`, 5},
		{"zero result", `{"operation":"subtract","a":5,"b":5}`, 0},
		{"negative decimal", `{"operation":"multiply","a":-2.5,"b":4}`, -10},
		{"trailing whitespace", `{"operation":"add","a":2,"b":3}   `, 5},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			request := httptest.NewRequest(
				http.MethodPost,
				"/api/calculate",
				strings.NewReader(tt.body),
			)
			request.Header.Set("Content-Type", "application/json")

			recorder := httptest.NewRecorder()

			Calculate(recorder, request)

			if recorder.Code != http.StatusOK {
				t.Fatalf("status = %d, want %d; body: %s",
					recorder.Code, http.StatusOK, recorder.Body.String())
			}

			if got := recorder.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("Content-Type = %q, want application/json", got)
			}

			var response struct {
				Result *float64 `json:"result"`
			}

			if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
				t.Fatalf("invalid JSON response: %v", err)
			}

			if response.Result == nil {
				t.Fatal("result field is missing")
			}

			if *response.Result != tt.want {
				t.Errorf("result = %v, want %v", *response.Result, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name       string
		method     string
		body       string
		wantStatus int
		wantError  string
	}{
		{
			"invalid HTTP method",
			http.MethodGet,
			"",
			http.StatusMethodNotAllowed,
			"method not allowed",
		},
		{
			"empty request body",
			http.MethodPost,
			"",
			http.StatusBadRequest,
			"invalid JSON request",
		},
		{
			"malformed JSON",
			http.MethodPost,
			`{"operation":`,
			http.StatusBadRequest,
			"invalid JSON request",
		},
		{
			"invalid data type",
			http.MethodPost,
			`{"operation":"add","a":"hello","b":5}`,
			http.StatusBadRequest,
			"invalid JSON request",
		},
		{
			"unknown JSON field",
			http.MethodPost,
			`{"operation":"add","a":10,"b":5,"extra":true}`,
			http.StatusBadRequest,
			"invalid JSON request",
		},
		{
			"multiple JSON objects",
			http.MethodPost,
			`{"operation":"add","a":10,"b":5} {"a":1}`,
			http.StatusBadRequest,
			"invalid JSON request",
		},
		{
			"trailing invalid data",
			http.MethodPost,
			`{"operation":"add","a":10,"b":5} invalid`,
			http.StatusBadRequest,
			"invalid JSON request",
		},
		{
			"missing operation",
			http.MethodPost,
			`{"a":10,"b":5}`,
			http.StatusBadRequest,
			"operation is required",
		},
		{
			"missing first operand",
			http.MethodPost,
			`{"operation":"add","b":5}`,
			http.StatusBadRequest,
			"first operand is required",
		},
		{
			"null first operand",
			http.MethodPost,
			`{"operation":"add","a":null,"b":5}`,
			http.StatusBadRequest,
			"first operand is required",
		},
		{
			"missing second operand",
			http.MethodPost,
			`{"operation":"multiply","a":10}`,
			http.StatusBadRequest,
			"second operand is required",
		},
		{
			"null second operand",
			http.MethodPost,
			`{"operation":"add","a":10,"b":null}`,
			http.StatusBadRequest,
			"second operand is required",
		},
		{
			"division by zero",
			http.MethodPost,
			`{"operation":"divide","a":10,"b":0}`,
			http.StatusBadRequest,
			"division by zero is not allowed",
		},
		{
			"negative square root",
			http.MethodPost,
			`{"operation":"sqrt","a":-9}`,
			http.StatusBadRequest,
			"square root of a negative number is not allowed",
		},
		{
			"unsupported operation",
			http.MethodPost,
			`{"operation":"unknown","a":10,"b":5}`,
			http.StatusBadRequest,
			"unsupported operation: unknown",
		},
		{
			"unexpected square root operand",
			http.MethodPost,
			`{"operation":"sqrt","a":81,"b":5}`,
			http.StatusBadRequest,
			"second operand is not allowed for this operation",
		},
		{
			"unexpected percentage operand",
			http.MethodPost,
			`{"operation":"percentage","a":25,"b":5}`,
			http.StatusBadRequest,
			"second operand is not allowed for this operation",
		},
		{
			"numeric overflow",
			http.MethodPost,
			`{"operation":"power","a":10,"b":400}`,
			http.StatusBadRequest,
			"calculation produced a non-finite result",
		},
		{
			"oversized request body",
			http.MethodPost,
			strings.Repeat(" ", maxRequestBodySize+1),
			http.StatusRequestEntityTooLarge,
			"request body is too large",
		},
		{
			"oversized trailing whitespace",
			http.MethodPost,
			`{"operation":"add","a":1,"b":2}` +
				strings.Repeat(" ", maxRequestBodySize),
			http.StatusRequestEntityTooLarge,
			"request body is too large",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			request := httptest.NewRequest(
				tt.method,
				"/api/calculate",
				strings.NewReader(tt.body),
			)
			request.Header.Set("Content-Type", "application/json")

			recorder := httptest.NewRecorder()

			Calculate(recorder, request)

			if recorder.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d; body: %s",
					recorder.Code, tt.wantStatus, recorder.Body.String())
			}

			if got := recorder.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("Content-Type = %q, want application/json", got)
			}

			var response ErrorResponse

			if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
				t.Fatalf("invalid JSON response: %v", err)
			}

			if response.Error != tt.wantError {
				t.Errorf("error = %q, want %q",
					response.Error, tt.wantError)
			}

			if tt.wantStatus == http.StatusMethodNotAllowed {
				if got := recorder.Header().Get("Allow"); got != http.MethodPost {
					t.Errorf("Allow header = %q, want POST", got)
				}
			}
		})
	}
}

func TestHealth(t *testing.T) {
	request := httptest.NewRequest(
		http.MethodGet,
		"/api/health",
		nil,
	)

	recorder := httptest.NewRecorder()

	Health(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", recorder.Code)
	}

	if got := recorder.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", got)
	}

	var response HealthResponse

	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatalf("invalid JSON response: %v", err)
	}

	if response.Status != "ok" {
		t.Errorf("health status = %q, want ok", response.Status)
	}
}

func TestHealthInvalidMethod(t *testing.T) {
	request := httptest.NewRequest(
		http.MethodPost,
		"/api/health",
		nil,
	)

	recorder := httptest.NewRecorder()

	Health(recorder, request)

	if recorder.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want 405", recorder.Code)
	}

	if got := recorder.Header().Get("Allow"); got != http.MethodGet {
		t.Errorf("Allow header = %q, want GET", got)
	}

	var response ErrorResponse

	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatalf("invalid JSON response: %v", err)
	}

	if response.Error != "method not allowed" {
		t.Errorf("unexpected error message: %q", response.Error)
	}
}
