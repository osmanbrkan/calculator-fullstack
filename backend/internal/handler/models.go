package handler

// CalculateRequest represents an incoming calculation request.
type CalculateRequest struct {
	Operation string   `json:"operation"`
	A         *float64 `json:"a"`
	B         *float64 `json:"b,omitempty"`
}

// CalculateResponse represents a successful calculation.
type CalculateResponse struct {
	Result float64 `json:"result"`
}

// ErrorResponse represents an API error.
type ErrorResponse struct {
	Error string `json:"error"`
}

// HealthResponse represents the health status of the API.
type HealthResponse struct {
	Status string `json:"status"`
}
