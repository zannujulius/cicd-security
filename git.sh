#!/bin/bash
git init
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/zannujulius/cicd-security.git
git push -u origin main