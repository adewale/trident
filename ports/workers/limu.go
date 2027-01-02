// Compile alongside worker.go from firede/limu v0.6.0.
package main

import (
	"time"

	"github.com/firede/limu"
	"github.com/firede/limu/diagram"
	"github.com/firede/limu/layout"
	"github.com/firede/limu/svg"
)

type renderSettings = layout.Options
type diagramError = diagram.Error

func optionsAt(now time.Time) *renderSettings {
	return &layout.Options{Now: now, Location: time.UTC}
}

func render(text string, options *renderSettings) (string, error) {
	scene, err := limu.Layout(text, options)
	if err != nil {
		return "", err
	}
	return svg.Render(scene, nil), nil
}
