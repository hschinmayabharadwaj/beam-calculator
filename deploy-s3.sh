#!/bin/bash

# AWS S3 Deployment Script for React App
# Make sure to configure AWS CLI first: aws configure

# Build the project
echo "Building React application..."
npm run build

# Set your bucket name (change this to your bucket name)
BUCKET_NAME="your-beam-calculator-bucket"
REGION="us-east-1"

# Create S3 bucket (skip if already exists)
echo "Creating S3 bucket..."
aws s3 mb s3://$BUCKET_NAME --region $REGION

# Configure bucket for static website hosting
echo "Configuring bucket for static website hosting..."
aws s3 website s3://$BUCKET_NAME --index-document index.html --error-document index.html

# Set bucket policy for public read access
cat > bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$BUCKET_NAME/*"
        }
    ]
}
EOF

aws s3api put-bucket-policy --bucket $BUCKET_NAME --policy file://bucket-policy.json

# Upload files to S3
echo "Uploading files to S3..."
aws s3 sync dist/ s3://$BUCKET_NAME --delete

# Create CloudFront distribution (optional for CDN)
echo "Your website is available at:"
echo "http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"

echo "Deployment completed!"
