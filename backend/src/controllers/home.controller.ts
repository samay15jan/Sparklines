
import type { NextFunction, Request, RequestHandler, Response } from 'express'

export class HomeController {
  public home: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      res.status(200).type('html').send(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>Sparklines Backend</title>
    <meta name="title" content="Sparklines Backend" />
    <meta name="description" content="The custom backend powering Sparklines, built with TypeScript." />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://sparklines-backend.samay15jan.com/" />
    <meta property="og:title" content="Sparklines Backend" />
    <meta property="og:description" content="A heavily extended JioSaavn API, evolved into a custom application backend." />

    <meta name="twitter:card" content="summary_large_image" />
    <meta property="twitter:url" content="https://sparklines-backend.samay15jan.com/" />
    <meta property="twitter:title" content="Sparklines Backend" />
    <meta property="twitter:description" content="The custom backend powering Sparklines." />

    <script src="https://cdn.tailwindcss.com"></script>

    <style>
      .no-select {
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
      }

      .no-select:focus {
        outline: none !important;
      }
    </style>
  </head>

  <body class="bg-[#111] no-select text-white">
    <div class="mx-auto min-h-screen max-w-screen-lg flex flex-col">
      <main class="flex flex-1 flex-col overflow-hidden">
        <div class="mx-auto my-auto container flex flex-col p-6 sm:p-8">

          <!-- Header -->
          <div class="relative mb-8 w-full">
            <div class="flex flex-wrap items-center gap-4 px-4 sm:px-8 w-full">
              <p class="text-2xl md:text-4xl text-transparent font-bold leading-none bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                Sparklines Backend
              </p>

              <span class="text-xs uppercase px-3 py-2 text-slate-400 rounded text-center bg-zinc-800 tracking-wide">
                Custom Backend
              </span>
            </div>
          </div>

          <!-- Main Content -->
          <div class="grid grid-cols-1 sm:grid-cols-4 relative grid-flow-row">

            <div class="h-[400vh] border-r border-white absolute left-0 opacity-10 -top-[100vh] -ml-px"></div>
            <div class="h-[400vh] border-r border-white absolute right-0 opacity-10 -top-[100vh]"></div>
            <div class="w-[400vw] border-t border-white absolute top-0 opacity-10 -left-[100vw]"></div>
            <div class="w-[400vw] border-t border-white absolute bottom-0 opacity-10 -left-[100vw]"></div>

            <!-- Documentation -->
            <a
              target="_blank"
              rel="noopener noreferrer"
              class="bg-white bg-opacity-0 border-b border-white border-opacity-5 relative -ml-px p-8 hover:bg-opacity-[3%] duration-100 group sm:col-span-2"
              href="https://docs.sparklines-backend.samay15jan.com"
            >
              <div class="flex flex-col">
                <span class="text-xs uppercase bg-opacity-10 rounded text-center max-w-fit px-2 py-1 font-bold tracking-wide bg-red-500 text-red-500">
                  Docs
                </span>

                <span class="text-neutral-200 font-bold text-2xl mt-2">
                  Documentation
                </span>

                <p class="text-neutral-500 mt-2">
                  Explore the API documentation to understand its endpoints,
                  features, and how to integrate with the Sparklines backend.
                </p>
              </div>

              <div class="h-[200vh] border-r border-white absolute -right-px opacity-[4%] -top-[100vh] hidden sm:flex"></div>
            </a>

            <!-- Source Code -->
            <a
              target="_blank"
              rel="noopener noreferrer"
              class="bg-white bg-opacity-0 border-b border-white border-opacity-5 relative -ml-px p-8 hover:bg-opacity-[3%] duration-100 group sm:col-span-2"
              href="https://github.com/samay15jan/sparklines-backend"
            >
              <div class="flex flex-col">
                <span class="text-xs uppercase rounded bg-opacity-10 text-center max-w-fit px-2 py-1 font-bold tracking-wide bg-green-500 text-green-500">
                  Open Source
                </span>

                <span class="text-neutral-200 font-bold text-2xl mt-2">
                  Source Code
                </span>

                <p class="text-neutral-500 mt-2">
                  Explore the source code, implementation, and architecture
                  of the backend on GitHub.
                </p>
              </div>
            </a>

            <!-- Collaboration -->
            <a
              target="_blank"
              rel="noopener noreferrer"
              class="bg-white bg-opacity-0 border-b border-white border-opacity-5 relative -ml-px p-8 hover:bg-opacity-[3%] duration-100 group sm:col-span-2"
              href="https://github.com/samay15jan/sparklines-backend/issues"
            >
              <div class="flex flex-col">
                <span class="text-xs uppercase rounded bg-opacity-10 text-center max-w-fit px-2 py-1 font-bold tracking-wide bg-violet-500 text-violet-500">
                  Collaborate
                </span>

                <span class="text-neutral-200 font-bold text-2xl mt-2">
                  Features / Bugs
                </span>

                <p class="text-neutral-500 mt-2">
                  Found a bug or have an idea for improvement?
                  Report an issue or contribute by submitting a pull request.
                </p>
              </div>

              <div class="h-[200vh] border-r border-white absolute -right-px opacity-[4%] -top-[100vh] hidden sm:flex"></div>
            </a>

            <!-- Author -->
            <a
              target="_blank"
              rel="noopener noreferrer"
              class="bg-white bg-opacity-0 border-b border-white border-opacity-5 relative -ml-px p-8 hover:bg-opacity-[3%] duration-100 group sm:col-span-2"
              href="https://github.com/samay15jan"
            >
              <div class="flex flex-col">
                <span class="text-xs uppercase rounded bg-opacity-10 text-center max-w-fit px-2 py-1 font-bold tracking-wide bg-blue-500 text-blue-500">
                  Author
                </span>

                <span class="text-neutral-200 font-bold text-2xl mt-2">
                  Samay Kumar
                </span>

                <p class="text-neutral-500 mt-2">
                  Sparklines Backend is developed and maintained by Samay Kumar.
                  Explore more projects and contributions on GitHub.
                </p>
              </div>
            </a>

          </div>

          <!-- Project Background -->
          <section class="mt-12 px-4 sm:px-8">
            <div class="mb-4">
              <span class="text-xs uppercase px-2 py-1 font-bold tracking-wide rounded bg-purple-500 bg-opacity-10 text-purple-400">
                Project Background
              </span>

              <h2 class="text-neutral-200 font-bold text-2xl mt-4">
                From an API to a dedicated application backend
              </h2>
            </div>

            <p class="text-neutral-400 leading-7 text-sm sm:text-base">
              Sparklines Backend originally started as an open-source project
              built on top of
              <a
                href="https://github.com/sumitkolhe/jiosaavn-api"
                target="_blank"
                rel="noopener noreferrer"
                class="text-purple-400 hover:text-pink-400 underline underline-offset-4"
              >
                JioSaavn API by Sumit Kolhe
              </a>.
              The original project provided a way to fetch music-related data
              from JioSaavn.
            </p>

            <p class="text-neutral-400 leading-7 text-sm sm:text-base mt-4">
              After understanding its internal architecture and working in
              depth, I started modifying and extending it substantially.
              What began as an API for fetching JioSaavn data gradually evolved
              into a dedicated backend for my application, Sparklines.
            </p>

            <p class="text-neutral-400 leading-7 text-sm sm:text-base mt-4">
              I introduced an entirely new set of application-level
              capabilities, including authentication and authorization,
              custom API endpoints, user management, database integration,
              and JWT-based authentication with bcrypt password hashing.
              The backend was extended and implemented in TypeScript,
              with the original functionality adapted to work alongside
              these additions.
            </p>

            <p class="text-neutral-400 leading-7 text-sm sm:text-base mt-4">
              Today, it serves as the backend infrastructure for Sparklines,
              handling application-specific operations and user data
              alongside its original JioSaavn-related functionality.
            </p>

          </section>

          <!-- Technology -->
          <section class="mt-10 px-4 sm:px-8 mb-8">
            <h3 class="text-neutral-200 font-bold text-lg mb-4">
              What it includes
            </h3>

            <div class="flex flex-wrap gap-2">
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">TypeScript</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">Node.js</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">Express</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">MongoDB</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">JWT</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">bcrypt</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">Authentication</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">Authorization</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">REST API</span>
              <span class="text-xs px-3 py-2 rounded bg-zinc-800 text-neutral-400">Cloudinary</span>
            </div>
          </section>

          <!-- Footer -->
          <footer class="px-4 sm:px-8 py-6 border-t border-white border-opacity-5">
            <p class="text-neutral-600 text-xs text-center">
              Sparklines Backend · Developed by Samay Kumar
            </p>
          </footer>

        </div>
      </main>
    </div>
  </body>
</html>`)
    } catch (error) {
      next(error)
    }
  }
}
