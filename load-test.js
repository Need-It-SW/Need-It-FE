import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = 'http://localhost:8080';

const USERNAME = 'namkung0131';
const PASSWORD = 'gang0131^^';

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

// 테스트 시작 전 로그인
export function setup() {

if (!USERNAME || !PASSWORD) {
    throw new Error('테스트 계정 환경변수를 설정해주세요.');
}
const loginResponse = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({
        username: USERNAME,
        password: PASSWORD,
    }),
    {
        headers: {
            'Content-Type': 'application/json',
        },
    }
);
const loginSuccess = check(loginResponse, {
    '로그인 성공': (r) => r.status === 200,
});
if (!loginSuccess) {
    throw new Error(`로그인 실패: ${loginResponse.status}`);
}
const accessToken = loginResponse.json('data.accessToken');
if (!accessToken) {
    throw new Error('Access Token 발급 실패');
}
return {
    token: accessToken,
};

}

// API 부하 테스트
export default function (data) {

const authHeaders = {
    headers: {
        Authorization: `Bearer ${data.token}`,
    },
};
// 1. 게시글 목록 조회
const requests = http.get(
    `${BASE_URL}/api/requests`,
    authHeaders
);
check(requests, {
    '게시글 조회 성공': (r) => r.status === 200,
});
sleep(1);
// 2. 인기 검색어 조회
const popular = http.get(
    `${BASE_URL}/api/searches/popular`,
    authHeaders
);
check(popular, {
    '인기 검색어 조회 성공': (r) => r.status === 200,
});
sleep(1);
// 3. 광고 조회
const ads = http.get(
    `${BASE_URL}/api/ads?placement=HOME`,
    authHeaders
);
check(ads, {
    '광고 조회 성공': (r) => r.status === 200,
});

}