var path = require("path");
var webpack = require("webpack");
// var ExtractTextPlugin = require("extract-text-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
var HtmlWebpackPlugin = require("html-webpack-plugin");
var CopyWebpackPlugin = require("copy-webpack-plugin");
var WebpackPwaManifest = require("webpack-pwa-manifest");
const UglifyJsPlugin = require("uglifyjs-webpack-plugin");
const VueLoaderPlugin = require("vue-loader/lib/plugin");

var browserTargets = [
  "> 1%",
  "iOS >= 8.0",
  "Android >= 4.4",
  "Chrome >= 30",
  "Safari >= 9",
  "Firefox ESR",
  "Opera 12.1"
];

var babelOptions = {
  babelrc: false,
  // presets: [ ['env', { browsers: browserTargets }], "stage-2" ]
  presets: [
    [
      "@babel/preset-env",
      {
        modules: false,
        targets: {
          browsers: ["> 1%", "last 2 versions", "not ie <= 8", "ie >= 11"]
        }
      }
    ]
  ]
};

module.exports = {
  watch: process.env.WEBPACK_WATCH === "true",
  entry: "./src/main.js",
  output: {
    path: path.resolve(__dirname, "./www"),
    publicPath: "",
    filename: "build.js"
  },
  module: {
    rules: [
      {
        test: /\.vue$/,
        loader: "vue-loader",
        options: {
          loaders: {
            js: {
              loader: "babel-loader",
              options: babelOptions
            }
          }
          // other vue-loader options go here
        }
      },
      {
        test: /\.js$/,
        loader: "babel-loader",
        exclude: file => /node_modules/.test(file) && !/\.vue\.js/.test(file),
        options: babelOptions
      },
      {
        test: /\.(png|jpe?g|gif|svg|webp)$/,
        loader: "file-loader",
        options: {
          name: "[name].[ext]?[hash]",
          outputPath: "assets/img/"
        }
      },
      {
        test: /\.(woff|woff2|ttf|eot)$/,
        loader: "file-loader",
        options: {
          name: "[name].[ext]?[hash]",
          outputPath: "assets/font/"
        }
      },
      {
        test: /\.ico$/,
        loader: "file-loader",
        options: {
          name: "[name].[ext]?[hash]",
          outputPath: "assets/icon/"
        }
      },
      {
        test: /\.geojson$/,
        loader: "file-loader",
        options: {
          name: "[name].[ext]?[hash]",
          outputPath: "assets/geojson/"
        }
      },
      {
        test: /moment-ru.js$/,
        loader: "file-loader",
        options: {
          name: "[name].[ext]?[hash]",
          outputPath: "assets/js/"
        }
      },
      // {
      //   test: /\.css$/,
      //   loader: ExtractTextPlugin.extract({
      //     fallback: "style-loader",
      //     use: [
      //       {
      //         loader: "css-loader",
      //         options: { importLoaders: 1 }
      //       },
      //       {
      //         loader: "postcss-loader",
      //         options: {
      //           plugins: [
      //             require("postcss-import")(),
      //             require("postcss-url")(),
      //             require("postcss-base64")({
      //               extensions: [".svg"],
      //               root: "src"
      //             }),
      //             require("postcss-cssnext")({ browsers: browserTargets })
      //           ]
      //         }
      //       }
      //     ]
      //   })
      // },
      {
        test: /\.css$/,
        use: [
          {
            loader:
              process.env.NODE_ENV !== "production"
                ? "vue-style-loader"
                : MiniCssExtractPlugin.loader,
            options: {
              hmr: process.env.NODE_ENV === "development"
            }
          },
          {
            loader: "css-loader",
            options: { importLoaders: 1 }
          },
          {
            loader: "postcss-loader",
            options: {
              plugins: [
                require("postcss-import")(),
                require("postcss-url")(),
                require("postcss-base64")({
                  extensions: [".svg"],
                  root: "src"
                }),
                require("postcss-cssnext")({ browsers: browserTargets })
              ]
            }
          }
        ]
      }
    ]
  },
  plugins: [
    new VueLoaderPlugin(),
    new MiniCssExtractPlugin({
      filename: "[name].css"
    }),
    // new ExtractTextPlugin("[name].css"),
    new HtmlWebpackPlugin({
      template: "src/index.html"
    }),
    new CopyWebpackPlugin([
      {
        from: "static/"
      }
    ]),
    new WebpackPwaManifest({
      name: "Велосипед 🚲 Каждый день | Челябинск",
      short_name: "ВКД 🚵 Челябинск" + process.env.apikey_thunderforestcycle,
      description:
        "Велосипед - Каждый день | Карта велосипедного Челябинска. На карте вы можете найти компанию, велопрокат, маршруты, велопарковки, велоремонт, велоквест, велотуры, объявления - все для прогулки на велосипеде по городу Челябинску.",
      icons: [
        {
          src: path.resolve("./src/assets/img/android-chrome-256x256.png"),
          sizes: [96, 128, 192, 256, 384, 512] // multiple sizes
        }
        // {
        //   src: path.resolve('src/assets/large-icon.png'),
        //   size: '1024x1024' // you can also use the specifications pattern
        // }
      ],
      theme_color: "#ffffff",
      background_color: "#ffffff",
      start_url: "./index.html",
      display: "standalone",
      orientation: "portrait",
      inject: true,
      fingerprints: true,
      ios: false,
      publicPath: null,
      includeDirectory: true,
      gcm_sender_id: "482941778795",
      DO_NOT_CHANGE_GCM_SENDER_ID: "Do not change the GCM Sender ID"
    })
  ],
  resolve: {
    alias: {
      vue$: "vue/dist/vue.esm.js"
      //// For development:
      // 'vue-onsenui/esm': path.join(__dirname, '..', 'OnsenUI', 'bindings', 'vue', 'esm'),
      // 'vue-onsenui$': path.join(__dirname, '..', 'OnsenUI', 'bindings', 'vue', 'dist', 'vue-onsenui'),
      // 'onsenui$': path.join(__dirname, '..', 'OnsenUI', 'build', 'js', 'onsenui'),
      // 'onsenui': path.join(__dirname, '..', 'OnsenUI', 'build'),
    }
  },
  devServer: {
    historyApiFallback: true,
    noInfo: true
  },
  performance: {
    hints: false
  },
  optimization: {
    runtimeChunk: "single",
    splitChunks: {
      chunks: "all"
    }
  },
  devtool: "#eval-source-map"
};
module.exports.mode = process.env.NODE_ENV;
if (process.env.NODE_ENV === "production") {
  module.exports.devtool = "#source-map";
  module.exports.optimization.minimizer = [
    new UglifyJsPlugin({
      exclude: /node_modules/,
      sourceMap: true,
      uglifyOptions: {
        warnings: false,
        output: {
          comments: false
        }
      }
    })
  ];
  // http://vue-loader.vuejs.org/en/workflow/production.html
  module.exports.plugins = (module.exports.plugins || []).concat([
    new webpack.DefinePlugin({
      "process.env": {
        NODE_ENV: '"production"',
        CITY: '"chelyabinsk"',
        WS_HOST: '"map-nodered-env-8292438.mircloud.host"',
        WS_PATH: '"/worldmap/socket.io"',
        apikey_thunderforestcycle: '"e6cddee28b73463fae988ab5e00dc67f"',
        widget_id: "92748",
        lat_city: '"55.160026"', //ш
        lon_city: '"61.402590"', //д
        vk_bike: '"71008034"',
        vk_overhear: '"90700964"',
        chat_city: '"chat_chelyabinsk"'
      }
    }),
    new webpack.LoaderOptionsPlugin({
      minimize: true
    })
  ]);
}

if (process.env.NODE_ENV === "development") {
  // http://vue-loader.vuejs.org/en/workflow/production.html
  module.exports.plugins = (module.exports.plugins || []).concat([
    new webpack.DefinePlugin({
      "process.env": {
        NODE_ENV: '"development"',
        CITY: '"chelyabinsk"',
        WS_HOST: '"map-nodered-env-8292438.mircloud.host"',
        WS_PATH: '"/worldmap/socket.io"',
        apikey_thunderforestcycle: '"e6cddee28b73463fae988ab5e00dc67f"',
        widget_id: "92748",
        lat_city: '"55.160026"', //ш
        lon_city: '"61.402590"', //д
        vk_bike: '"71008034"',
        vk_overhear: '"90700964"',
        chat_city: '"chat_chelyabinsk"'
      }
    })
  ]);
}
