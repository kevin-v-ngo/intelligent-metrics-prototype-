package main

import (
	"encoding/gob"
	"encoding/json"
	"fmt"
	"io"
	"os"
)

// TimeSeriesData represents a timeseries with name, source, and datapoints
// Based on CockroachDB's tsdump format
type TimeSeriesData struct {
	Name       string
	Source     string
	Datapoints []Datapoint
}

// Datapoint represents a single timeseries point
type Datapoint struct {
	TimestampNanos int64
	Value          float64
}

// Output format for JSON
type OutputSeries struct {
	Metric string            `json:"metric"`
	Labels map[string]string `json:"labels"`
	Points []OutputPoint     `json:"points"`
}

type OutputPoint struct {
	T int64   `json:"t"` // timestamp in seconds
	V float64 `json:"v"` // value
}

func main() {
	decoder := gob.NewDecoder(os.Stdin)
	var allSeries []OutputSeries

	// Read all gob-encoded timeseries from stdin
	for {
		var ts TimeSeriesData
		err := decoder.Decode(&ts)
		if err == io.EOF {
			break
		}
		if err != nil {
			fmt.Fprintf(os.Stderr, "Error decoding gob: %v\n", err)
			continue
		}

		// Convert to output format
		labels := map[string]string{}
		if ts.Source != "" {
			labels["source"] = ts.Source
		}

		points := make([]OutputPoint, len(ts.Datapoints))
		for i, dp := range ts.Datapoints {
			points[i] = OutputPoint{
				T: dp.TimestampNanos / 1000000000, // convert nanoseconds to seconds
				V: dp.Value,
			}
		}

		allSeries = append(allSeries, OutputSeries{
			Metric: ts.Name,
			Labels: labels,
			Points: points,
		})
	}

	// Output as JSON
	encoder := json.NewEncoder(os.Stdout)
	encoder.SetIndent("", "  ")
	if err := encoder.Encode(allSeries); err != nil {
		fmt.Fprintf(os.Stderr, "Error encoding JSON: %v\n", err)
		os.Exit(1)
	}
}
