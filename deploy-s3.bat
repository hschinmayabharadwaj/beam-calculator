@echo off
REM AWS S3 Deployment Script for React App (Windows)
REM Make sure to configure AWS CLI first: aws configure

REM Build the project
echo Building React application...
call npm run build

REM Set your bucket name (change this to your bucket name)
set BUCKET_NAME=your-beam-calculator-bucket
set REGION=us-east-1

REM Create S3 bucket (skip if already exists)
echo Creating S3 bucket...
aws s3 mb s3://%BUCKET_NAME% --region %REGION%

REM Configure bucket for static website hosting
echo Configuring bucket for static website hosting...
aws s3 website s3://%BUCKET_NAME% --index-document index.html --error-document index.html

REM Create bucket policy file
echo Creating bucket policy...
echo { > bucket-policy.json
echo     "Version": "2012-10-17", >> bucket-policy.json
echo     "Statement": [ >> bucket-policy.json
echo         { >> bucket-policy.json
echo             "Sid": "PublicReadGetObject", >> bucket-policy.json
echo             "Effect": "Allow", >> bucket-policy.json
echo             "Principal": "*", >> bucket-policy.json
echo             "Action": "s3:GetObject", >> bucket-policy.json
echo             "Resource": "arn:aws:s3:::%BUCKET_NAME%/*" >> bucket-policy.json
echo         } >> bucket-policy.json
echo     ] >> bucket-policy.json
echo } >> bucket-policy.json

aws s3api put-bucket-policy --bucket %BUCKET_NAME% --policy file://bucket-policy.json

REM Upload files to S3
echo Uploading files to S3...
aws s3 sync dist/ s3://%BUCKET_NAME% --delete

echo Your website is available at:
echo http://%BUCKET_NAME%.s3-website-%REGION%.amazonaws.com

echo Deployment completed!
pause
