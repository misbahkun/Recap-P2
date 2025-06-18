const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const WorkboxPlugin = require('workbox-webpack-plugin');

module.exports = {
  entry: './src/app.js',
  output: {
    filename: 'bundle.[contenthash].js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg)$/,
        type: 'asset/resource',
        generator: {
          filename: 'assets/[name][ext]',
        },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './index.html',
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: 'service-worker.js', to: '' },
        { from: 'manifest.json', to: '' },
        { from: 'favicon.ico', to: '' },
        { from: 'src/icons', to: 'icons' }, 
        { from: 'src/screenshots', to: 'screenshots' },
        { from: 'public', to: 'assets' }, 
        { from: 'offline.html', to: '' }, 
      ],
    }),
    new WorkboxPlugin.InjectManifest({
      swSrc: './service-worker.js',
      swDest: 'service-worker.js',
      additionalManifestEntries: [
        { url: '/manifest.json', revision: `${Date.now()}` },
        { url: '/offline.html', revision: `${Date.now()}` },
        { url: '/icons/icon-192.png', revision: `${Date.now()}` },
        { url: '/icons/icon-512.png', revision: `${Date.now()}` },
      ],
    }),
  ],
  mode: 'development',
  devtool: 'source-map',
  devServer: {
    static: path.resolve(__dirname, 'dist'),
    port: 8080,
    open: true,
    hot: false,
    liveReload: false,
  },
};