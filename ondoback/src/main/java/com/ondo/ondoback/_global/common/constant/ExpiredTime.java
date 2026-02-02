package com.ondo.ondoback._global.common.constant;

public class ExpiredTime {
    public static final Long ACCESS_TOKEN_EXPIRED_TIME = 10 * 60 * 1000L;
    public static final Long REFRESH_TOKEN_EXPIRED_TIME = 14 * 24 * 60 * 60 * 1000L;

    public static final int COOKIE_DELETE_AGE = 0;
    public static final int COOKIE_REFRESH_MAX_AGE = 14 * 24 * 60 * 60;

    public static final int EMAIL_VERIFY_AGE = 5;
    public static final int REGISTER_EXPIRED_TIME = 30;
}
