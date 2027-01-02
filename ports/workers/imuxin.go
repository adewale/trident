// Compile alongside worker.go from imuxin/pele-go at 9265974.
package main

import (
	pele "github.com/imuxin/pele-go"
	"time"
)

type renderSettings = pele.Options
type diagramError = pele.Error

func optionsAt(now time.Time) *renderSettings {
	return &pele.Options{Now: now}
}

func render(text string, options *renderSettings) (string, error) {
	result, err := pele.Render(text, *options)
	return result.SVG, err
}
