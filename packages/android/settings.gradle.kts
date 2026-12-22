// Standalone build for the icons Android library (Solar: R.drawable.solar_*, Pixelarticons: R.drawable.px_*, Sticker: R.drawable.wis_*). Consumers can use it as a composite build:
//   settings.gradle.kts:  includeBuild("path/to/icons-d2/packages/android")
//   build.gradle.kts:     implementation("com.iconsd2:solar-icons")
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "solar-icons"
