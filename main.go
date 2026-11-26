package main

import (
	"embed"
	"log"

	"github.com/wailsapp/wails/v3/pkg/application"
)

var version = "dev"

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	// Create an instance of the app structure
	app := NewApp(version)

	// Create application with options
	wailsApp := application.New(application.Options{
		Name: "clock-dashboard",
		Services: []application.Service{
			application.NewService(app),
		},
		Assets: application.AssetOptions{
			Handler: application.AssetFileServerFS(assets),
		},
		Mac: application.MacOptions{
			ApplicationShouldTerminateAfterLastWindowClosed: true,
		},
	})

	app.window = wailsApp.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:            "clock-dashboard",
		Width:            800,
		Height:           480,
		DisableResize:    false,
		StartState:       application.WindowStateNormal,
		Frameless:        false,
		BackgroundColour: application.NewRGB(27, 38, 54),
		URL:              "/",
	})

	// The event loop has stopped once Run returns, so dialogs can't be shown here.
	if err := wailsApp.Run(); err != nil {
		log.Fatal("Application error: ", err)
	}
}
