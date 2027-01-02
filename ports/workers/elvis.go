// Compile alongside worker.go from elvis972602/pele-go v0.3.0.
package main

import (
	"time"

	pele "github.com/elvis972602/pele-go"
	_ "github.com/elvis972602/pele-go/all"
)

type renderSettings = pele.Options
type diagramError = pele.Error

func optionsAt(now time.Time) *renderSettings {
	return &pele.Options{Now: &now, Location: time.UTC}
}

func render(text string, options *renderSettings) (string, error) {
	result, err := pele.Render(text, *options)
	return result.SVG, err
}
