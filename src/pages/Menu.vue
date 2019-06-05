<template>
  <v-ons-page modifier="white">
    <div class="profile-pic">
      <img src="../assets/img/groupe_avatar.webp">
    </div>

    <!-- <v-ons-list-title>Access</v-ons-list-title>
    <v-ons-list>
      <v-ons-list-item v-for="(item, index) in access" :key="item.title"
        :modifier="md && 'nodivider'"
        @click="loadView(index)"
      >
        <div class="left">
          <v-ons-icon fixed-width class="list-item__icon" :icon="item.icon"></v-ons-icon>
        </div>
        <div class="center">
          {{ item.title }}
        </div>
        <div class="right">
          <v-ons-icon icon="fa-link"></v-ons-icon>
        </div>
      </v-ons-list-item>
    </v-ons-list>-->
    <!-- <v-ons-list-title>Auth</v-ons-list-title>
    <v-ons-list>
      <v-ons-list-item v-for="item in auth" :key="item.title"
        :modifier="md && 'nodivider'"
        @click.prevent="login"
      >
        <div class="left">
          <v-ons-icon fixed-width class="list-item__icon" :icon="item.icon"></v-ons-icon>
        </div>
        <div class="center">
          {{ item.title }}
        </div>
        <div class="right">
          <v-ons-icon icon="fa-link"></v-ons-icon>
        </div>
      </v-ons-list-item>
    </v-ons-list>-->
    <v-ons-list-title>Мы в соцсетях</v-ons-list-title>
    <v-ons-list>
      <v-ons-list-item
        v-for="item in links"
        :key="item.title"
        :modifier="'nodivider'"
        @click.prevent="loadLink(item.url)"
      >
        <div class="left">
          <v-ons-icon fixed-width class="list-item__icon" :icon="item.icon"></v-ons-icon>
        </div>
        <div class="center">{{ item.title }}</div>
        <div class="right">
          <v-ons-icon icon="fa-external-link"></v-ons-icon>
        </div>
      </v-ons-list-item>
    </v-ons-list>
    <v-ons-list-title>Установка виджета</v-ons-list-title>
    <v-ons-list>
      <v-ons-list-item
        v-for="item in auth"
        :key="item.title"
        :modifier="'nodivider'"
        @click.prevent="call(item.comand)"
      >
        <div class="left">
          <v-ons-icon fixed-width class="list-item__icon" :icon="item.icon"></v-ons-icon>
        </div>
        <div class="center">{{ item.title }}</div>
        <div class="right">
          <v-ons-icon icon="fa-external-link"></v-ons-icon>
        </div>
      </v-ons-list-item>
    </v-ons-list>
  </v-ons-page>
</template>

<script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions({
      AUTH_REQUEST: "auth/AUTH_REQUEST"
    }),
    loadView(index) {
      this.$store.commit("tabbar/set", index + 1);
      this.$store.commit("splitter/toggle");
    },
    loadLink(url) {
      window.open(url, "_blank");
    },
    login: function() {
      console.log("login AUTH_REQUEST menu");
      VK.Auth.login(function(response) {
        if (response.session) {
          console.log(
            "/* Пользователь успешно авторизовался */"
          ); /* Пользователь успешно авторизовался */
          if (response.settings) {
            /* Выбранные настройки доступа пользователя, если они были запрошены */
          }
        } else {
          /* Пользователь нажал кнопку Отмена в окне авторизации */
          console.log(
            "/* Пользователь нажал кнопку Отмена в окне авторизации */"
          );
        }
      });
    },
    settings() {},
    call(comand) {
      switch (comand) {
        case "login":
          console.log("/* login */");
          this.login();
          break;
        case "settings":
          console.log("/* settings */");
          VK.callMethod("showSettingsBox", 8214);
          break;
        case "set-permission":
          console.log("/* set-permission */");
          VK.callMethod("showGroupSettingsBox", 64);
          break;
        case "set-widget":
          // запрос установки виджета
          // типы виджетов можно глянуть тут https://vk.com/dev/objects/appWidget
          // как подключить виджет можно глянуть тут https://vk.com/dev/apps_widgets
          console.log("/* set-widget */");
          VK.callMethod(
            "showAppWidgetPreviewBox",
            "text",
            "return {" + '"title": "Тест",' + '"text": "Текст тест"' + "};"
          );

          // типы событий, генерируемых после выполнения запроса на установку виджета можно глянуть тут https://vk.com/dev/apps_widgets
          // работа с событиями вк https://vk.com/dev/Javascript_SDK?f=4.1.+VK.addCallback
          VK.addCallback("onAppWidgetPreviewSuccess", function f(data) {
            console.log("Виджет успешно добавлен");
          });
          break;
        default:
          break;
      }
    }
    //     login_2: function () {
    //   this.AUTH_REQUEST().then(() => {
    //     console.log('login AUTH_REQUEST menu');
    //         VK.Auth.login(function(response) {
    //   if (response.session) {
    //   console.log('/* Пользователь успешно авторизовался */');     /* Пользователь успешно авторизовался */
    //     if (response.settings) {
    //       /* Выбранные настройки доступа пользователя, если они были запрошены */
    //     }
    //   } else {
    //     /* Пользователь нажал кнопку Отмена в окне авторизации */
    //     console.log('/* Пользователь нажал кнопку Отмена в окне авторизации */');
    //   }
    // });
    //   })
    // }
  },
  data() {
    return {
      links: [
        // {
        //   title: 'Docs',
        //   icon: 'ion-document-text',
        //   url: 'https://onsen.io/v2/docs/guide/vue/'
        // },
        {
          title: "Встречи",
          icon: "fa-vk",
          url: "https://vk.com/bike_everyday_chelyabinsk"
        },
        {
          title: "Фото и обсуждение",
          icon: "fa-vk",
          url: "https://vk.com/bike_overhear_chelyabinsk"
        }
        // {
        //   title: 'Forum',
        //   icon: 'ion-chatboxes',
        //   url: 'https://community.onsen.io/'
        // },
        // {
        //   title: 'Twitter',
        //   icon: 'ion-social-twitter',
        //   url: 'https://twitter.com/Onsen_UI'
        // }
      ],
      access: [
        {
          title: "Feed",
          icon: "ion-home, material:md-home"
        },
        {
          title: "Forms",
          icon: "ion-edit, material:md-edit"
        },
        {
          title: "Animations",
          icon: "ion-film-marker, material: md-movie-alt"
        }
      ],
      auth: [
        // {
        //   title: "settings",
        //   icon: "ion-social-vimeo, material:md-home",
        //   comand: "settings"
        // },
        {
          title: "set-permission",
          icon: "ion-social-vimeo, material:md-home",
          comand: "set-permission"
        },
        {
          title: "set-widget",
          icon: "ion-edit, material:md-edit",
          comand: "set-widget"
        }
        // {
        //   title: "login",
        //   icon: "ion-film-marker, material: md-movie-alt",
        //   comand: "login"
        // }
      ]
    };
  }
};
</script>

<style scoped>
.profile-pic {
  width: 100%;
  background-color: #fff;
  border-bottom: 1px solid #ddd;
  color: rgba(0, 0, 0, 0.56);
  /* padding-bottom: 8px; */
}
.page--material .profile-pic {
  background-color: #f6f6f6;
}

.profile-pic > img {
  display: block;
  max-width: 100%;
}
</style>

<style>
.page--material__background.page--white__background {
  background-color: #fff;
}
</style>
