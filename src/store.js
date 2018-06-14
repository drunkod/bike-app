// import axios from 'axios';
import {firebaseMutations, firebaseAction} from 'vuexfire';

export default {
  mutations: {
    ...firebaseMutations
  },
  modules: {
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
        index: 3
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
          onlinebike: [],
          eventbike: [],
          roadbike: [],
          easyroute: [],
          route: []
        },
        result: {
          borough: [],
          shop: [],
          master: [],
          park: [],
          onlinebike: [],
          eventbike: [],
          roadbike: [],
          easyroute: [],
          route: []
        },
        multiselect_options: {
          // borough: [],
          // shop: [],
          // master: [],
          // park: [],
          // onlinebike: [],
          // eventbike: [],
          // roadbike: [],
          // easyroute: [],
          later: []
        }
      },
      getters: {
        open: (state, getters, rootState) => {
          if (rootState.tabbar.index === 4) {
            console.log("таб4");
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
            case "onlinebike":
              return state.result.onlinebike;
            case "eventbike":
              return state.result.eventbike;
            case "roadbike":
              return state.result.roadbike;
            default:
              console.log("нет такого поиска");
          }
        },
        getMultiselectOptions: state => {
          var arr = [];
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
          return [{
              title: "Вы искали раньше",
              options: state.multiselect_options.later
            },{
              title: "Районы города",
              options: state.search.borough
            },
            {
                title: "Магазины",
                options: state.search.shop
              }]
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
            case "onlinebike":
              return state.search.onlinebike;
            case "eventbike":
              return state.search.eventbike;
            case "roadbike":
              return state.search.roadbike;
            default:
              console.log("нет такого поиска");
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
          console.log(payload);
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
            case "onlinebike":
              state.search.onlinebike.push(Search);
              break;
            case "eventbike":
              state.search.eventbike.push(Search);
              break;
            case "roadbike":
              state.search.roadbike.push(Search);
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
            case "onlinebike":
              state.result.onlinebike = Results.results;
              break;
            case "eventbike":
              state.result.eventbike = Results.results;
              break;
            case "roadbike":
              state.result.roadbike = Results.results;
              break;
            case "roadbike":
              state.result.later = Results.results;
              break;
            default:
              console.log("нет такого поиска");
          }
        }
      }
    },

    map: {
      strict: true,
      namespaced: true,
      state: {
        bounds: "",
        select_borough: "",
        click_layer_id: "",
        actionSheetInfo: {
          title: "",
          adress: "",
          phone: "",
          open: "",
          type: "",
          animation: "default",
          animationOptions: { duration: 0.2, delay: 1, timing: "ease-in" },
          visible: false
        }
      },
      mutations: {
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
          console.log(layer_id);
          state.select_borough = layer_id;
        },
        set_actionSheetInfo(state, title) {
          state.actionSheetInfo = {
            title: title,
            adress: "Челябинск",
            type: "район",
            animation: "default",
            visible: true
          };
        }
      }
    },

    auth: {
      strict: true,
      namespaced: true,
      state: {
        token: localStorage.getItem('user-token') || '',
        status: '',
        hasLoadedOnce: false
      },
      mutations: {
        AUTH_REQUEST: (state) => {
          state.status = 'loading'
        },
        AUTH_SUCCESS: (state, resp) => {
          state.status = 'success'
          state.token = resp.token
          state.hasLoadedOnce = true
        },
        AUTH_ERROR: (state) => {
          state.status = 'error'
          state.hasLoadedOnce = true
        },
        AUTH_LOGOUT: (state) => {
          state.token = ''
        }
      },
        getters: {
          isAuthenticated: state => !!state.token,
          authStatus: state => state.status,
        },
        actions: {
          AUTH_REQUEST: ({state, commit, dispatch}) => {
            return new Promise((resolve, reject) => {
              console.log(state);
              commit('AUTH_REQUEST')
              apiCall({url: 'auth', data: user, method: 'POST'})
              .then(resp => {
                localStorage.setItem('user-token', resp.token)
                // Here set the header of your ajax library to the token value.
                // example with axios
                // axios.defaults.headers.common['Authorization'] = resp.token
                commit('AUTH_SUCCESS', resp)
                dispatch('USER_REQUEST')
                resolve(resp)
              })
              .catch(err => {
                commit('AUTH_ERROR', err)
                localStorage.removeItem('user-token')
                reject(err)
              })
            })
        },
        AUTH_LOGOUT: ({commit, dispatch}) => {
            return new Promise((resolve, reject) => {
              commit('AUTH_LOGOUT')
              localStorage.removeItem('user-token')
              resolve()
            })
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
        question: []
      },
      getters: {
        geojson: state => name => {
          const geoJsonFunc = function(item) {
            return {
              "type": "Feature",
              "properties": {
                "item": item
              },
              "geometry": {
                "type": "Point",
                "coordinates": [item.geo.long, item.geo.lat]
              }
            }
          };
          switch (name) {
            case "now":
              return {
                "type": "FeatureCollection",
                "features": state.now.map(geoJsonFunc)
            }
            case "users":
            return {
              "type": "FeatureCollection",
              "features": state.users.map(geoJsonFunc)
            }
            case "event":
            return {
              "type": "FeatureCollection",
              "features": state.event.map(geoJsonFunc)
            }
            case "report":
            return {
              "type": "FeatureCollection",
              "features": state.report.map(geoJsonFunc)
            }
            case "market":
            return {
              "type": "FeatureCollection",
              "features": state.market.map(geoJsonFunc)
            }
            case "question":
            return {
              "type": "FeatureCollection",
              "features": state.question.map(geoJsonFunc)
            }
            default:
              console.log("нет такого geojsonа");
          }
        },
        timeline_items: (state, getters) => {
          let n = 0;
          const timeLineFunc = function(item) {
            
            return {
              id: n++,
              group: 0,
              type_post: item.type,
              start: item.tst.create,
              content: item.msg
            }
          };

            return getters.posts.map(timeLineFunc)

        },
        posts: state => [...state.now, ...state.users,
           ...state.event, ...state.report, ...state.sos,
            ...state.market,...state.question],
        posts_now: state => [...state.now]
         },
      actions: {
        setNowRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('now', ref)
        }),
        setUsersRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('users', ref)
        }),
        setEventRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('event', ref)
        }),
        setReportRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('report', ref)
        }),
        setSosRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('sos', ref)
        }),
        setMarketRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('market', ref)
        }),
        setQuestionRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('question', ref)
        })
      },
    },
    timeline: {
      strict: true,
      namespaced: true,
      state: {
        items: []
      },
      getters: {
        geojson: state => name => {
          const geoJsonFunc = function(item) {
            return {
              "type": "Feature",
              "properties": {
                "item": item
              },
              "geometry": {
                "type": "Point",
                "coordinates": [item.geo.long, item.geo.lat]
              }
            }
          };
          switch (name) {
            case "now":
              return {
                "type": "FeatureCollection",
                "features": state.now.map(geoJsonFunc)
            }
            case "users":
            return {
              "type": "FeatureCollection",
              "features": state.users.map(geoJsonFunc)
            }
            case "event":
            return {
              "type": "FeatureCollection",
              "features": state.event.map(geoJsonFunc)
            }
            case "report":
            return {
              "type": "FeatureCollection",
              "features": state.report.map(geoJsonFunc)
            }
            case "market":
            return {
              "type": "FeatureCollection",
              "features": state.market.map(geoJsonFunc)
            }
            case "question":
            return {
              "type": "FeatureCollection",
              "features": state.question.map(geoJsonFunc)
            }
            default:
              console.log("нет такого geojsonа");
          }
        },
        timeline_items: (state, getters) => {
          let n = 0;
          const timeLineFunc = function(item) {
            
            return {
              id: n++,
              group: 0,
              type_post: item.type,
              start: item.tst.create,
              content: item.msg
            }
          };

            return getters.posts.map(timeLineFunc)

        },
        posts: state => [...state.now, ...state.users,
           ...state.event, ...state.report, ...state.sos,
            ...state.market,...state.question],
        posts_now: state => [...state.now]
         },
      actions: {
        setNowRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('now', ref)
        }),
        setUsersRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('users', ref)
        }),
        setEventRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('event', ref)
        }),
        setReportRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('report', ref)
        }),
        setSosRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('sos', ref)
        }),
        setMarketRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('market', ref)
        }),
        setQuestionRef: firebaseAction(({
          bindFirebaseRef
        }, ref) => {
          bindFirebaseRef('question', ref)
        })
      },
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
        feed_all: state => [...state.now, ...state.users,
           ...state.event, ...state.report, ...state.sos,
            ...state.market,...state.question],
        feed_now: state => [...state.now]
         },
      mutations: {
        setNow(state, payload) {
          state.now.push(payload);
        },
        setUsers(state, payload) {
          state.users.push(payload);
        },
        setEvent(state, payload) {
          state.event.push(payload);
        },
        setReport(state, payload) {
          state.report.push(payload);
        },
        setSos(state, payload) {
          state.sos.push(payload);
        },
        setMarket(state, payload) {
          state.market.push(payload);
        },
        setQuestion(state, payload) {
          state.question.push(payload);
        }
      },
      actions: {
        setNow ({commit}, payload){
          commit('setNow', payload)
        },
        setUsers ({commit}, payload){
          commit('setUsers', payload)
        },
        setEvent ({commit}, payload){
          commit('setEvent', payload)
        },
        setReport ({commit}, payload){
          commit('setReport', payload)
        },
        setSos ({commit}, payload){
          commit('setSos', payload)
        },
        setMarket ({commit}, payload){
          commit('setMarket', payload)
        },
        setQuestion ({commit}, payload){
          commit('setQuestion', payload)
        }
      }
    }
  }
};
