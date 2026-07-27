<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>{{ config('app.name', 'Taskly') }}</title>

        <!-- Fonts (Preloaded via Vite fonts plugin if configured) -->
        <link rel="preconnect" href="https://fonts.bunny.net">
         <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css">
        
        <!-- Styles & Scripts -->
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body className="antialiased bg-slate-950">
        <div id="app"></div>
    </body>
</html>
