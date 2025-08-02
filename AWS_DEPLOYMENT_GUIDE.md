# AWS Deployment Guide for React Beam Calculator

## Prerequisites
1. AWS Account (free tier available)
2. AWS CLI installed and configured
3. Node.js and npm installed

## Option 1: AWS S3 + CloudFront (Recommended for Static Sites)

### Step 1: Install AWS CLI
Download and install from: https://aws.amazon.com/cli/

### Step 2: Configure AWS CLI
```bash
aws configure
```
Enter your:
- AWS Access Key ID
- AWS Secret Access Key  
- Default region (e.g., us-east-1)
- Output format (json)

### Step 3: Build your project
```bash
npm run build
```

### Step 4: Deploy using the script
```bash
# On Windows
deploy-s3.bat

# On Linux/Mac
chmod +x deploy-s3.sh
./deploy-s3.sh
```

### Step 5: Custom Domain (Optional)
1. Go to Route 53 in AWS Console
2. Create hosted zone for your domain
3. Add CNAME record pointing to S3 website URL

**Cost:** ~$1-5/month for small traffic

---

## Option 2: AWS Amplify (Easiest Option)

### Step 1: Initialize Amplify
```bash
amplify init
```

### Step 2: Add hosting
```bash
amplify add hosting
```

### Step 3: Deploy
```bash
amplify publish
```

**Benefits:**
- Automatic HTTPS
- Global CDN
- Automatic CI/CD from Git
- Custom domains included

**Cost:** ~$1-10/month

---

## Option 3: AWS EC2 (For More Control)

### Step 1: Launch EC2 Instance
1. Go to EC2 Dashboard
2. Launch new instance (t2.micro for free tier)
3. Choose Ubuntu/Amazon Linux
4. Configure security groups (ports 80, 443, 22)

### Step 2: Install dependencies on EC2
```bash
# Connect to instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install Node.js and nginx
sudo yum update -y
sudo yum install -y nodejs npm nginx git

# Clone your project
git clone your-repo-url
cd your-project
npm install
npm run build

# Configure nginx
sudo cp build/* /var/www/html/
sudo systemctl start nginx
sudo systemctl enable nginx
```

**Cost:** Free tier eligible, ~$8-20/month after

---

## Option 4: AWS ECS with Fargate (Containerized)

### Step 1: Create Dockerfile
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Step 2: Deploy to ECS
1. Build and push to ECR
2. Create ECS cluster
3. Create task definition
4. Create service

**Cost:** ~$10-30/month

---

## Quick Start - AWS Amplify (Recommended)

1. **Fork the project to GitHub**
2. **Go to AWS Amplify Console**
3. **Click "New App" → "Host web app"**
4. **Connect your GitHub repo**
5. **Configure build settings:**
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm install
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: dist
       files:
         - '**/*'
   ```
6. **Deploy!**

Your app will be live at: https://[app-id].amplifyapp.com

## Manual S3 Deployment (Immediate)

If you want to deploy right now without CLI setup:

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Go to AWS S3 Console**
3. **Create new bucket** (unique name)
4. **Upload all files from `dist/` folder**
5. **Go to Properties → Static website hosting**
6. **Enable hosting, set index.html as index document**
7. **Go to Permissions → Bucket Policy**
8. **Add this policy:**
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::your-bucket-name/*"
       }
     ]
   }
   ```

Your site will be available at:
`http://your-bucket-name.s3-website-region.amazonaws.com`

## Cost Comparison

| Service | Monthly Cost | Features |
|---------|-------------|----------|
| S3 + CloudFront | $1-5 | Basic hosting, CDN |
| Amplify | $1-15 | CI/CD, custom domains, SSL |
| EC2 | $8-20 | Full control, server access |
| ECS Fargate | $10-30 | Containerized, scalable |

## Security Best Practices

1. **Enable CloudFront** for HTTPS and better performance
2. **Use IAM roles** with minimal permissions
3. **Enable AWS WAF** for protection against attacks
4. **Regular security audits** and monitoring
5. **Environment variables** for sensitive data

## Monitoring and Analytics

1. **CloudWatch** for performance monitoring
2. **AWS X-Ray** for application tracing
3. **Google Analytics** integration
4. **Cost monitoring** with AWS Budgets

Choose AWS Amplify for the easiest deployment experience!
