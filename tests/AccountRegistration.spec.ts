/*
testcase:Accountregistration
step1: Navigate to aplication url
step2: go to my account and click on register button
step3: Fill the registration form with random data
step4: Agree ti privacy policy and submit the format
step5: validate the confirmation */

import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { RegistrationPage } from '../pages/RegistrationPage';
import {RandomDataUtil} from '../utils/randomdatagenerator';
import {TestConfig} from '../test.config';

test('User registration test',async({page})=>{
    const config=new TestConfig();
    await page.goto(config.appUrl); // navigate the url

    // go to my account and click on register button
    const homepage=new HomePage(page);
    await homepage.clickMyAccount();
    await homepage.clickRegister();

    // Fill the registration form with random data
    const registrationpage =new RegistrationPage(page);
    await registrationpage.setFirstName(RandomDataUtil.getFirstName());
    await registrationpage.setLastName(RandomDataUtil.getlastName());
    await registrationpage.setEmail(RandomDataUtil.getEmail());
    await registrationpage.setTelephone(RandomDataUtil.getPhoneNumber());
    const password=RandomDataUtil.getPassword();
    await registrationpage.setPassword(password);
    await registrationpage.setConfirmPassword(password);
    await registrationpage.setPrivacyPolicy();
    await registrationpage.clickContinue();

    //validate the confirmation message
    const confirmationMsg=await registrationpage.getConfirmationMsg();
    expect(confirmationMsg).toContain("Your Account Has Been Created!");



});