package handler

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"

	"sezzle-calculator/backend/internal/calculator"
)

const maxRequestBodySize = 4096

// Calculate handles arithmetic calculation requests.
func Calculate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", http.MethodPost)
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxRequestBodySize)

	var request CalculateRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(&request); err != nil {
		writeDecodeError(w, err)
		return
	}

	// Ensure the request contains exactly one JSON object.
	if err := decoder.Decode(new(any)); err != io.EOF {
		writeDecodeError(w, err)
		return
	}

	if request.Operation == "" {
		writeError(w, http.StatusBadRequest, "operation is required")
		return
	}

	if request.A == nil {
		writeError(w, http.StatusBadRequest, "first operand is required")
		return
	}

	if (request.Operation == calculator.SquareRoot ||
		request.Operation == calculator.Percentage) && request.B != nil {
		writeError(w, http.StatusBadRequest,
			"second operand is not allowed for this operation")
		return
	}

	result, err := calculator.Calculate(
		request.Operation,
		*request.A,
		request.B,
	)

	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, CalculateResponse{
		Result: result,
	})
}

// Health returns the health status of the API.
func Health(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	writeJSON(w, http.StatusOK, HealthResponse{
		Status: "ok",
	})
}

// writeDecodeError handles invalid and oversized request bodies.
func writeDecodeError(w http.ResponseWriter, err error) {
	var maxBytesError *http.MaxBytesError

	if errors.As(err, &maxBytesError) {
		writeError(w, http.StatusRequestEntityTooLarge,
			"request body is too large")
		return
	}

	writeError(w, http.StatusBadRequest, "invalid JSON request")
}

// writeJSON sends a JSON response with the specified HTTP status.
func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("failed to write JSON response: %v", err)
	}
}

// writeError sends a standardized JSON error response.
func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, ErrorResponse{
		Error: message,
	})
}
