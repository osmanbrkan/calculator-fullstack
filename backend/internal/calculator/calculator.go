package calculator

import (
	"errors"
	"fmt"
	"math"
)

// Supported calculator operations.
const (
	Add        = "add"
	Subtract   = "subtract"
	Multiply   = "multiply"
	Divide     = "divide"
	Power      = "power"
	SquareRoot = "sqrt"
	Percentage = "percentage"
)

// Calculate performs the requested arithmetic operation.
// The second operand is required only for binary operations.
func Calculate(operation string, a float64, b *float64) (float64, error) {
	if math.IsNaN(a) || math.IsInf(a, 0) {
		return 0, errors.New("first operand must be a finite number")
	}

	var result float64

	switch operation {
	case Add, Subtract, Multiply, Divide, Power:
		if b == nil {
			return 0, errors.New("second operand is required")
		}

		if math.IsNaN(*b) || math.IsInf(*b, 0) {
			return 0, errors.New("second operand must be a finite number")
		}

		switch operation {
		case Add:
			result = a + *b

		case Subtract:
			result = a - *b

		case Multiply:
			result = a * *b

		case Divide:
			if *b == 0 {
				return 0, errors.New("division by zero is not allowed")
			}
			result = a / *b

		case Power:
			result = math.Pow(a, *b)
		}

	case SquareRoot:
		if a < 0 {
			return 0, errors.New("square root of a negative number is not allowed")
		}
		result = math.Sqrt(a)

	case Percentage:
		result = a / 100

	default:
		return 0, fmt.Errorf("unsupported operation: %s", operation)
	}

	if math.IsNaN(result) || math.IsInf(result, 0) {
		return 0, errors.New("calculation produced a non-finite result")
	}

	return result, nil
}
