package calculator

import (
	"math"
	"testing"
)

// operand returns a pointer to a numeric value for test cases.
func operand(value float64) *float64 {
	return &value
}

func TestCalculate(t *testing.T) {
	tests := []struct {
		name      string
		operation string
		a         float64
		b         *float64
		want      float64
	}{
		{"addition", Add, 12, operand(8), 20},
		{"subtraction", Subtract, 10, operand(15), -5},
		{"multiplication", Multiply, 7, operand(8), 56},
		{"division", Divide, 10, operand(4), 2.5},
		{"power", Power, 2, operand(3), 8},
		{"square root", SquareRoot, 81, nil, 9},
		{"percentage", Percentage, 25, nil, 0.25},
		{"negative numbers", Multiply, -5, operand(-4), 20},
		{"decimal numbers", Multiply, -2.5, operand(4.2), -10.5},
		{"zero first operand", Add, 0, operand(5), 5},
		{"zero second operand", Add, 5, operand(0), 5},
		{"zero multiplication", Multiply, 10, operand(0), 0},
		{"zero square root", SquareRoot, 0, nil, 0},
		{"zero percentage", Percentage, 0, nil, 0},
		{"zero exponent", Power, 5, operand(0), 1},
		{"negative exponent", Power, 2, operand(-3), 0.125},
		{"fractional exponent", Power, 243, operand(0.2), 3},
		{"floating point addition", Add, 0.1, operand(0.2), 0.3},
		{"negative percentage", Percentage, -50, nil, -0.5},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.operation, tt.a, tt.b)

			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}

			tolerance := 1e-12 * math.Max(1, math.Abs(tt.want))

			if math.IsNaN(got) || math.IsInf(got, 0) ||
				math.Abs(got-tt.want) > tolerance {
				t.Errorf("Calculate() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name      string
		operation string
		a         float64
		b         *float64
		wantError string
	}{
		{
			"division by zero",
			Divide, 10, operand(0),
			"division by zero is not allowed",
		},
		{
			"negative square root",
			SquareRoot, -9, nil,
			"square root of a negative number is not allowed",
		},
		{
			"missing second operand",
			Add, 10, nil,
			"second operand is required",
		},
		{
			"unsupported operation",
			"unknown", 10, operand(5),
			"unsupported operation: unknown",
		},
		{
			"NaN first operand",
			Add, math.NaN(), operand(5),
			"first operand must be a finite number",
		},
		{
			"infinite first operand",
			Add, math.Inf(1), operand(5),
			"first operand must be a finite number",
		},
		{
			"NaN second operand",
			Add, 10, operand(math.NaN()),
			"second operand must be a finite number",
		},
		{
			"infinite second operand",
			Add, 10, operand(math.Inf(-1)),
			"second operand must be a finite number",
		},
		{
			"power overflow",
			Power, 10, operand(400),
			"calculation produced a non-finite result",
		},
		{
			"multiplication overflow",
			Multiply, math.MaxFloat64, operand(2),
			"calculation produced a non-finite result",
		},
		{
			"invalid fractional power",
			Power, -4, operand(0.5),
			"calculation produced a non-finite result",
		},
		{
			"zero raised to negative exponent",
			Power, 0, operand(-1),
			"calculation produced a non-finite result",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := Calculate(tt.operation, tt.a, tt.b)

			if err == nil {
				t.Fatal("expected an error, got nil")
			}

			if err.Error() != tt.wantError {
				t.Errorf("error = %q, want %q", err.Error(), tt.wantError)
			}
		})
	}
}
