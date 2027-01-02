package main

import (
	"context"
	pele "github.com/Broderick-Westrope/pele-go"
	_ "github.com/Broderick-Westrope/pele-go/all"
	"time"
)

type renderSettings = pele.Options

func optionsAt(now time.Time) *renderSettings { return &pele.Options{Now: now} }
func render(text string, options *renderSettings) (string, error) {
	result, err := pele.Render(context.Background(), text, *options)
	return result.SVG, err
}
