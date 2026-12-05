<template>
  <main class="wscn-http404-container">
    <div class="wscn-http404">
      <div class="pic-404">
        <img
          class="pic-404__parent"
          src="@/assets/404_images/404.png"
          alt=""
        />
        <img
          class="pic-404__child left"
          src="@/assets/404_images/404_cloud.png"
          alt=""
        />
        <img
          class="pic-404__child mid"
          src="@/assets/404_images/404_cloud.png"
          alt=""
        />
        <img
          class="pic-404__child right"
          src="@/assets/404_images/404_cloud.png"
          alt=""
        />
      </div>
      <div class="bullshit">
        <h1 class="bullshit__oops">{{ $t('common:404Error') }}</h1>
        <h2 class="bullshit__headline">
          {{ $t('layout:error.notFound') }}
        </h2>
        <p class="bullshit__info">
          {{ $t('common:thePageYouAreLookingForDoesNotExistCheck') }}
        </p>
        <router-link
          to="/index"
          class="bullshit__return-home"
        >
          {{ $t('layout:error.home') }}
        </router-link>
      </div>
    </div>
  </main>
</template>

<style src="./style.css"></style>
