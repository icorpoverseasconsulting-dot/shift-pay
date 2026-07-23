const fs = require('fs');
const path = require('path');
const { withProjectBuildGradle, withDangerousMod } = require('expo/config-plugins');

const SDK_JUNCTION = 'D:\\\\Dev\\\\AndroidSdk';

function withAndroidKotlinFix(config) {
  config = withProjectBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      return config;
    }

    let contents = config.modResults.contents;

    if (!contents.includes("findProperty('android.kotlinVersion')")) {
      contents = contents.replace(
        /buildscript\s*\{\s*\n(\s*)repositories\s*\{/,
        `buildscript {
  ext {
    kotlinVersion = findProperty('android.kotlinVersion') ?: '2.1.20'
  }
$1repositories {`
      );

      contents = contents.replace(
        "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')",
        'classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlinVersion")'
      );
    }

    config.modResults.contents = contents;
    return config;
  });

  return withDangerousMod(config, [
    'android',
    async (config) => {
      const localPropertiesPath = path.join(
        config.modRequest.platformProjectRoot,
        'local.properties'
      );

      if (fs.existsSync(SDK_JUNCTION.replace(/\\\\/g, '\\'))) {
        fs.writeFileSync(localPropertiesPath, `sdk.dir=${SDK_JUNCTION}\n`);
      }

      return config;
    },
  ]);
}

module.exports = withAndroidKotlinFix;
