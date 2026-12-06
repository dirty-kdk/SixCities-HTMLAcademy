import axios from "axios";

export const createAPI = () => axios.create({
    baseURL: 'https://14.design.htmlacademy.pro/spec/six-cities',
    timeout: 5000
})