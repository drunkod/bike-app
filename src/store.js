// import axios from 'axios';
// import { vuexfireMutations, firestoreAction } from "vuexfire";
// import { DataSet } from "vue2vis";
// const { auth, routesCollection } = require("./firebaseConfig.js");
import createPersistedState from "vuex-persistedstate";
import { supabase } from "./supabaseConfig";

const moment = require("moment");
// root state commit("tabbar/set", 0, { root: true });
export default {
  mutations: {
    ...vuexfireMutations
  },
  plugins: [createPersistedState()],  
  modules: {
    user: {
      strict: true,
      namespaced: true,
      state: {
        status: null
      },
      mutations: {
        setUser(state, payload) {
          state.status = payload;
        }
      },
      actions: {
        async signInAction({ commit }, form) {
          try {
            const { error, user } = await supabase.auth.signIn({
              email: form.email,
              password: form.password,
            });
            if (error) throw error;
            alert("You've Signed In successfully");
            // await router.push('/')
            commit('setUser', user.email)
          } catch (error) {
            alert(error.error_description || error.message);
          }
        },
        async signUpAction({dispatch}, form) {
          try {
            const { error} = await supabase.auth.signUp({
              email: form.email,
              password: form.password,
            });
            if (error) throw error;
            alert("You've been registered successfully");
            await dispatch("signInAction", form)
          } catch (error) {
            alert(error.error_description || error.message);
          }
        },
        async signOutAction({ commit }) {
          try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            commit('setUser', null)
            alert("You've been logged Out successfully");
            // await router.push("/sign-in");
          } catch (error) {
            alert(error.error_description || error.message);
          }
        },
      }
    },

    navigator: {
      strict: true,
      namespaced: true,
      state: {
        stack: [],
        options: {}
      },
      mutations: {
        push(state, page) {
          state.stack.push(page);
        },
        pop(state) {
          if (state.stack.length > 1) {
            state.stack.pop();
          }
        },
        replace(state, page) {
          state.stack.pop();
          state.stack.push(page);
        },
        reset(state, page) {
          state.stack = [page || state.stack[0]];
        },
        options(state, newOptions = {}) {
          state.options = newOptions;
        }
      }
    },

    splitter: {
      strict: true,
      namespaced: true,
      state: {
        open: false
      },
      mutations: {
        toggle(state, shouldOpen) {
          if (typeof shouldOpen === "boolean") {
            state.open = shouldOpen;
          } else {
            state.open = !state.open;
          }
        }
      }
    },

    tabbar: {
      strict: true,
      namespaced: true,
      state: {
        //открытый таб при загрузке
        index: 1
      },
      getters: {
        GetIndex: state => {
          return state.index;
        }
      },
      mutations: {
        set(state, index, rootState) {
          state.index = index;
        }
      }
    },

    search: {
      strict: true,
      namespaced: true,
      state: {
        open: false,
        SelectedResult: {},
        search: {
          borough: [],
          shop: [],
          master: [],
          park: [],
          roadbike: [],
          easyroute: [],
          route: [],
          now: [],
          event: [],
          users: [],
          report: [],
          sos: [],
          market: [],
          question: []
        },
        result: {
          borough: [],
          shop: [],
          master: [],
          park: [],
          roadbike: [],
          easyroute: [],
          route: [],
          now: [],
          event: [],
          users: [],
          report: [],
          sos: [],
          market: [],
          question: []
        },
        multiselect_options: {
          // borough: [],
          // shop: [],
          // master: [],
          // park: [],
          // now: [],
          // event: [],
          // roadbike: [],
          // easyroute: [],
          later: []
        }
      },
      getters: {
        open: (state, getters, rootState) => {
          //при открытии открытии таба
          // - открывается поиск
          if (rootState.tabbar.index === 2) {
            console.log("таб2 ");
            return true;
          }
          return false;
        },
        getResultByName: state => name => {
          switch (name) {
            case "borough":
              return state.result.borough;
            case "shop":
              return state.result.shop;
            case "master":
              return state.result.master;
            case "park":
              return state.result.park;
            case "roadbike":
              return state.result.roadbike;
            case "now":
              return state.result.now;
            case "event":
              return state.result.event;
            case "users":
              return state.result.users;
            case "report":
              return state.result.report;
            case "sos":
              return state.result.sos;
            case "market":
              return state.result.market;
            case "question":
              return state.result.question;
            default:
              console.log("нет такого store.getResultByName");
          }
        },
        getMultiselectOptions: state => {
          // var arr = [];
          // if (this.multiselect_options.borough[0]) {
          //   arr.push({
          //     title: "Районы города",
          //     options: state.multiselect_options.borough
          //   })
          // }
          // if (this.multiselect_options.shop[0]) {
          //   arr.push({
          //     title: "Магазины",
          //     options: state.multiselect_options.shop
          //   })
          // }
          // var shallowCopy = state.search.borough.slice();
          // var shallowCopy2 = state.search.shop.slice();
          return [
            {
              title: "Вы искали раньше",
              options: state.multiselect_options.later
            },
            {
              title: "Мастерские",
              options: state.search.master
            },
            {
              title: "Магазины",
              options: state.search.shop
            },
            {
              title: "Районы города",
              options: state.search.borough
            }
            // {
            //     title: "Сейчас",
            //     options: state.search.now
            //   },{
            //   title: "Встречи",
            //   options: state.search.event
            // },
            // {
            //     title: "Новые участники",
            //     options: state.search.users
            //   },{
            //   title: "Фото отчеты",
            //   options: state.search.report
            // },
            // {
            //     title: "Взаимопомощь",
            //     options: state.search.sos
            //   },
            // {
            //     title: "Маркет",
            //     options: state.search.market
            //   },{
            //   title: "Вопросы",
            //   options: state.search.question
            // }
          ];
        },
        getSearchByName: state => name => {
          switch (name) {
            case "borough":
              return state.search.borough;
            case "shop":
              return state.search.shop;
            case "master":
              return state.search.master;
            case "park":
              return state.search.park;
            case "roadbike":
              return state.search.roadbike;
            case "now":
              return state.search.now;
            case "event":
              return state.search.event;
            case "users":
              return state.search.users;
            case "report":
              return state.search.report;
            case "sos":
              return state.search.sos;
            case "market":
              return state.search.market;
            case "question":
              return state.search.question;
            default:
              console.log("нет такого store.getSearchByName");
          }
        }
      },
      mutations: {
        open(state, isOpen) {
          if (isOpen) {
            state.open = true;
          }
        },
        setSelectedResult(state, payload) {
          // console.log(payload);
          state.SelectedResult = payload;
        },
        setSearch(state, Search) {
          switch (Search.source) {
            case "borough":
              state.search.borough.push(Search);
              break;
            case "shop":
              state.search.shop.push(Search);
              break;
            case "master":
              state.search.master.push(Search);
              break;
            case "park":
              state.search.park.push(Search);
              break;
            case "roadbike":
              state.search.roadbike.push(Search);
              break;
            case "now":
              state.search.now.push(Search);
              break;
            case "event":
              state.search.event.push(Search);
              break;
            case "users":
              state.search.users.push(Search);
              break;
            case "report":
              state.search.report.push(Search);
              break;
            case "sos":
              state.search.sos.push(Search);
              break;
            case "market":
              state.search.market.push(Search);
              break;
            case "question":
              state.search.question.push(Search);
              break;
            default:
              console.log("нет такого поиска");
          }
        },
        setResultByName(state, Results) {
          switch (Results.name) {
            case "borough":
              state.result.borough = Results.results;
              break;
            case "shop":
              state.result.shop = Results.results;
              break;
            case "master":
              state.result.master = Results.results;
              break;
            case "park":
              state.result.park = Results.results;
              break;
            case "roadbike":
              state.result.roadbike = Results.results;
              break;
            case "now":
              state.result.now = Results.results;
              break;
            case "event":
              state.result.event = Results.results;
              break;
            case "users":
              state.result.users = Results.results;
              break;
            case "report":
              state.result.report = Results.results;
              break;
            case "sos":
              state.result.sos = Results.results;
              break;
            case "market":
              state.result.market = Results.results;
              break;
            case "question":
              state.result.question = Results.results;
              break;
            default:
              console.log("нет такого store.setResultByName");
          }
        }
      }
    },

    map: {
      strict: true,
      namespaced: true,
      state: {
        geoJson: {
          now: {},
          users: {},
          event: {},
          report: {},
          sos: {},
          market: {},
          question: {},
          routes: {}
        },
        clearLayer: "",
        bounds: "",
        select_borough: "",
        clicked_db: {}
        // actionSheetInfo: {
        //   title: "",
        //   adress: "",
        //   phone: "",
        //   open: "",
        //   type: "",
        //   animation: "default",
        //   animationOptions: { duration: 0.2, delay: 1, timing: "ease-in" },
        //   visible: false
        // }
      },
      mutations: {
        clearLayer(state, type) {
          state.clearLayer = type;
        },
        setGeoJson(state, geojson) {
          switch (geojson.type_post) {
            case "now":
            case "users":
            case "event":
            case "report":
            case "sos":
            case "market":
            case "question":
            case "routes":
              state.geoJson[geojson.type_post] = geojson;
              break;
            default:
              break;
          }
        },
        createMap(state, bounds) {
          state.bounds = bounds;
        },
        set_bounds(state, bounds) {
          state.bounds = bounds;
        },
        clickOnMarker(state, layer_id) {
          state.click_layer_id = layer_id;
        },
        set_select_borough(state, layer_id) {
          // console.log(layer_id);
          state.select_borough = layer_id;
        },
        // set_actionSheetInfo(state, title) {
        //   state.actionSheetInfo = {
        //     title: title,
        //     adress: "Челябинск",
        //     type: "район",
        //     animation: "default",
        //     visible: true
        //   };
        // },
        set_clicked_db(state, payload) {
          state.clicked_db = {};
          state.clicked_db = payload;
        }
      }
    },

    auth: {
      strict: true,
      namespaced: true,
      state: {
        // token: localStorage.getItem("user-token") || "",
        status: "",
        hasLoadedOnce: false,
        user: null,
        userProfile: null,
        bot_topic: null
      },
      mutations: {
        AUTH_REQUEST: state => {
          state.status = "loading";
        },
        AUTH_SUCCESS: state => {
          state.status = "success";
          state.hasLoadedOnce = true;
        },
        AUTH_ERROR: state => {
          state.status = "error";
          state.hasLoadedOnce = true;
        },
        AUTH_LOGOUT: state => {
          state.token = "";
        },
        UPDATE_USER(state, { user }) {
          state.user = user;
        },
        SET_USER(state, payload) {
          state.user = payload;
        },
        SET_PROFILE(state, payload) {
          state.userProfile = payload;
        },
        SET_LOADING(state, resp) {
          state.loading = resp;
        },
        SET_ERROR(state, resp) {
          state.error = resp;
        },
        CLEAR_ERROR(state) {
          state.error = null;
        },
        CLEAR_USER(state) {
          state.user = null;
        },
        CLEAR_PROFILE(state) {
          state.userProfile = null;
        },
        SetbotTopic(state, payload) {
          state.bot_topic = payload;
        }
      },
      getters: {
        isAuthenticated: state => !!state.user,
        authStatus: state => state.status,
        user: state => {
          if (!!state.user) {
            let { displayName, photoURL, uid } = state.user;
            return {
              first_name: displayName.split(" ")[0],
              last_name: displayName.split(" ")[1],
              photo_url: photoURL,
              id: uid.split("|")[1],
              type_social: uid.split("|")[0]
            };
          } else {
            return null;
          }
        },
        GetbotTopic: state => {
          if (!!state.bot_topic) {
            return state.bot_topic;
          } else {
            return 0;
          }
        }
      },
      actions: {
        AUTH_REQUEST: ({ state, commit, dispatch }, email) => {
          return new Promise((resolve, reject) => {
            console.log(window.location.href);

            commit("AUTH_REQUEST");
            auth
              .signInWithEmailLink(email, window.location.href)
              .then(function(result) {
                // Clear the URL to remove the sign-in link parameters.
                if (history && history.replaceState) {
                  window.history.replaceState(
                    {},
                    document.title,
                    window.location.href.split("?")[0]
                  );
                }

                // Signed-in user's information.
                const newUser = result.user;

                var isNewUser = result.additionalUserInfo.isNewUser;
                console.log(result);
                commit("AUTH_SUCCESS", result);
                commit("SET_USER", newUser);
                // commit("tabbar/set", 0, { root: true });

                // dispatch("SET_CLAIMS");
                resolve(result);
              })
              .catch(function(error) {
                // Handle Errors here.
                var errorCode = error.code;
                var errorMessage = error.message;
                // [START_EXCLUDE]
                // handleError(error);
                console.log(error);
                commit("AUTH_ERROR", error);
                reject(error);
                // [END_EXCLUDE]
              });
          });
        },
        AUTH_LOGOUT: ({ commit, dispatch }) => {
          return new Promise((resolve, reject) => {
            commit("AUTH_LOGOUT");
            resolve();
          });
        },
        // SET_CLAIMS: ({ commit, dispatch }) => {
        //   return new Promise((resolve, reject) => {
        //     auth.currentUser
        //       .getIdTokenResult()
        //       .then(idTokenResult => {
        //         // Confirm the user is an Admin.
        //         if (!!idTokenResult.claims) {
        //           // Show admin UI.
        //           let userProfile = idTokenResult.claims;
        //           commit("SET_PROFILE", userProfile);
        //           resolve(userProfile);
        //         } else {
        //           // Show regular user UI.
        //         }
        //       })
        //       .catch(error => {
        //         console.log(error);
        //         reject(error);
        //       });
        //   });
        // },
        HANDLE_SIGN_IN: ({ commit, dispatch }) => {
          return new Promise((resolve, reject) => {
            if (auth.isSignInWithEmailLink(window.location.href)) {
              console.log("window.location.href: " + window.location.href);
              var email;
              // var email = window.localStorage.getItem("emailForSignIn");

              var prefix = "email";

              var desiredValue = window.location.href.match(
                new RegExp("[?&]" + prefix + ".*?=(.*?)[&#$]", "")
              );
              email = desiredValue && desiredValue[1];

              prefix = "topic";
              var topic;
              desiredValue = window.location.href.match(
                new RegExp("[?&]" + prefix + ".*?=(.*?)[&#$]", "")
              );
              topic = desiredValue && desiredValue[1];
              // The client SDK will parse the code from the link for you.

              if (email) {
                console.log("email:" + email);

                dispatch("AUTH_REQUEST", email);
                commit("SetbotTopic", topic);
                resolve();
              }
            }
          });
        }
      }
    },
    db: {
      // VuexFire will check the type of the property to bind as an array or as
      // an object
      strict: true,
      namespaced: true,
      state: {
        now: [],
        users: [],
        event: [],
        report: [],
        sos: [],
        market: [],
        question: [],
        routes: []
      },
      getters: {
        db_all: state => [
          ...state.now,
          ...state.users,
          ...state.event,
          ...state.report,
          ...state.sos,
          ...state.market,
          ...state.question
          // ...state.routes
        ],
        getDbData: state => type => {
          return [...state[type]];
        }
      },
      actions: {
        // saveUserGeojson: firestoreAction(({ state }, geojson) => {
        //   // we first create a copy that excludes `id`
        //   // this exclusion is automatic because `id` is non-enumerable
        //   // const user = { ...state.user }
        //   // user.lastName = newLastName

        //   // return the promise so we can await this action
        //   return routesCollection
        //     .doc()
        //     .set(geojson)
        //     .then(() => {
        //       console.log('geojson updated!')
        //     })
        // }),
        saveUserGeojson({ commit }, geojson) {
          console.log(JSON.stringify(geojson));

          return routesCollection
            .doc()
            .set(geojson)
            .then(() => {
              console.log("geojson updated!");
            });
        },
        setNowRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("now", ref);
        }),
        setUsersRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("users", ref);
        }),
        setEventRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("event", ref);
        }),
        setReportRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("report", ref);
        }),
        setSosRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("sos", ref);
        }),
        setMarketRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("market", ref);
        }),
        setQuestionRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("question", ref);
        }),
        setRoutesRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("routes", ref);
        })
      }
    },
    timeline: {
      strict: true,
      namespaced: true,
      state: {
        selected_items: [],
        groups: [
          {
            id: "now",
            visible: true,
            content: ""
          }
        ],
        now: [],
        users: [],
        event: [],
        report: [],
        sos: [],
        market: [],
        question: [],
        visible: {
          now: [],
          users: [],
          event: [],
          report: [],
          sos: [],
          market: [],
          question: []
        },
        invisible: {
          now: [],
          users: [],
          event: [],
          report: [],
          sos: [],
          market: [],
          question: []
        }
      },
      getters: {
        items: state => {
          return [
            ...state.now,
            ...state.users,
            ...state.event
            // ...state.report,
            // ...state.sos,
            // ...state.market,
            // ...state.question
          ];
        },
        invisible_items: state => {
          return [
            ...state.invisible.now,
            ...state.invisible.users,
            ...state.invisible.event
            // ...state.invisible.report,
            // ...state.invisible.sos,
            // ...state.invisible.market,
            // ...state.invisible.question
          ];
        },
        visible_items: state => {
          return [
            ...state.visible.now,
            ...state.visible.users,
            ...state.visible.event
            // ...state.visible.report,
            // ...state.visible.sos,
            // ...state.visible.market,
            // ...state.visible.question
          ];
        }
      },
      mutations: {
        set_selected_items(state, payload) {
          state.selected_items = payload;
        },
        visible_group(state, payload) {
          switch (payload.type) {
            case "now":
              state.groups.splice(0, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            case "users":
              state.groups.splice(1, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            case "event":
              state.groups.splice(2, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            case "report":
              state.groups.splice(3, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            case "sos":
              state.groups.splice(4, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            case "market":
              state.groups.splice(5, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            case "question":
              state.groups.splice(6, 1, {
                id: payload.type,
                visible: payload.visible,
                content: ""
              });
              break;
            default:
              break;
          }
        },
        set(state, payload) {
          state[payload.group].push(payload);
        },
        set_visible(state, payload) {
          // console.log('set_visible' +JSON.stringify(payload));

          if (payload[0]) {
            payload.map(item => {
              switch (item.type) {
                case "now":
                case "users":
                case "event":
                case "report":
                case "sos":
                case "market":
                case "question":
                  state.visible[item.type].push(item);
                  break;
                default:
                  break;
              }
            });
          } else {
            return;
          }
        },
        set_invisible(state, payload) {
          if (payload[0]) {
            payload.map(item => {
              switch (item.type) {
                case "now":
                case "users":
                case "event":
                case "report":
                case "sos":
                case "market":
                case "question":
                  state.invisible[item.type].push(item);
                  break;
                default:
                  break;
              }
            });
          } else {
            return;
          }
        },
        clear(state, payload) {
          state[payload] = [];
        },
        clear_visible(state) {
          state.visible.now = [];
          state.visible.users = [];
          state.visible.event = [];
          state.visible.report = [];
          state.visible.sos = [];
          state.visible.market = [];
          state.visible.question = [];
        },
        clear_invisible(state) {
          state.invisible.now = [];
          state.invisible.users = [];
          state.invisible.event = [];
          state.invisible.report = [];
          state.invisible.sos = [];
          state.invisible.market = [];
          state.invisible.question = [];
        }
      },
      actions: {
        set({ commit }, payload) {
          commit("set", payload);
        }
      }
    },
    feed: {
      // VuexFire will check the type of the property to bind as an array or as
      // an object
      strict: true,
      namespaced: true,
      state: {
        now: [],
        users: [],
        event: [],
        report: [],
        sos: [],
        market: [],
        question: []
      },
      getters: {
        feed_all: state => [
          ...state.now,
          ...state.users,
          ...state.event,
          ...state.report,
          ...state.sos,
          ...state.market,
          ...state.question
        ],
        feed_now: state => [...state.now]
      },
      mutations: {
        clear(state, type) {
          switch (type) {
            case "now":
            case "users":
            case "event":
            case "report":
            case "sos":
            case "market":
            case "question":
              state[type] = [];
              break;
            default:
              break;
          }
        },
        set(state, payload) {
          switch (payload.type) {
            case "now":
            case "users":
            case "event":
            case "report":
            case "sos":
            case "market":
            case "question":
              state[payload.type] = [];
              break;
            default:
              break;
          }
        }
      },
      actions: {
        set({ commit }, payload) {
          commit("set", payload);
        }
      }
    },
    weather: {
      // VuexFire will check the type of the property to bind as an array or as
      // an object
      strict: true,
      namespaced: true,
      state: {
        weather: []
      },
      getters: {
        getWeatherData: state => {
          return state.weather;
        },
        day: state => {
          let step = 0;
          return state.weather.filter(({ day, time }) => {
            if (
              moment(day, moment.ISO_8601).isSame(
                moment().add(step, "day"),
                "day"
              ) &&
              (time === "15" ||
                time === "16" ||
                time === "17" ||
                time === "18" ||
                time === "19" ||
                time === "20" ||
                time === "21" ||
                time === "22" ||
                time === "23")
            ) {
              step++;
              return true;
            } else {
              return false;
            }
          });
        }
      },
      actions: {
        // saveUserGeojson: firestoreAction(({ state }, geojson) => {
        //   // we first create a copy that excludes `id`
        //   // this exclusion is automatic because `id` is non-enumerable
        //   // const user = { ...state.user }
        //   // user.lastName = newLastName

        //   // return the promise so we can await this action
        //   return routesCollection
        //     .doc()
        //     .set(geojson)
        //     .then(() => {
        //       console.log('geojson updated!')
        //     })
        // }),
        // saveUserGeojson({ commit }, geojson) {
        //   console.log(JSON.stringify(geojson));

        //   return routesCollection
        //     .doc()
        //     .set(geojson)
        //     .then(() => {
        //       console.log("geojson updated!");
        //     });
        // },
        setRef: firestoreAction(({ bindFirestoreRef }, ref) => {
          bindFirestoreRef("weather", ref);
        })
      }
    }
  }
};
