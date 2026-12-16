const { getDefaultConfig } = require("expo/metro-config");
const { withUnistylesConfig } = require("react-native-unistyles/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

module.exports = withUnistylesConfig(config);
