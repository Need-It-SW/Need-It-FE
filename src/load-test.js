import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 20 },
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
    ],

    thresholds: {
        http_req_duration: ['p(95)<1000'],
        http_req_failed: ['rate<0.01'],
    },
};

const BASE_URL = 'http://localhost:8080';

export default function () {

    // 게시글 목록 조회
    const requests = http.get(
        `${BASE_URL}/api/requests`
    );

    check(requests, {
        '게시글 조회 성공': (r) => r.status === 200,
    });

    sleep(1);

    // 인기 검색어 조회
    const popular = http.get(
        `${BASE_URL}/api/searches/popular`
    );

    check(popular, {
        '인기 검색어 조회 성공': (r) => r.status === 200,
    });

    sleep(1);

    // 광고 조회
    const ads = http.get(
        `${BASE_URL}/api/ads`
    );

    check(ads, {
        '광고 조회 성공': (r) => r.status === 200,
    });

    sleep(1);
}