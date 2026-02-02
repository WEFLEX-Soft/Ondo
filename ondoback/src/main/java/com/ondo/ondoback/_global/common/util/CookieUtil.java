package com.ondo.ondoback._global.common.util;

import com.ondo.ondoback._global.common.constant.ApiPath;
import jakarta.servlet.http.Cookie;

public class CookieUtil {

    public static Cookie createCookie(String key, String value, int maxAge) {
        Cookie cookie = new Cookie(key, value);
        cookie.setMaxAge(maxAge);
        cookie.setSecure(true);
        cookie.setHttpOnly(true);
        cookie.setPath(ApiPath.PATH + "/auth");

        return cookie;
    }
}
