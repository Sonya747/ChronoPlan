"use client";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="flex h-screen w-full overflow-hidden">
          {/* 左侧导航栏 */}
          <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col shrink-0">
            {/* 侧边栏上方：当月微型日历 */}
            <div className="p-4 border-b border-sidebar-border">
              <Card className="bg-sidebar-accent border-sidebar-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-sidebar-foreground">
                    当月日历
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48 flex items-center justify-center text-sidebar-accent-foreground text-xs">
                    微型日历占位
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 任务分类收纳 */}
            <ScrollArea className="flex-1">
              <div className="p-4">
                <div className="text-sm font-medium text-sidebar-foreground mb-2">
                  任务分类
                </div>
                <div className="space-y-2">
                  <Card className="bg-sidebar-accent border-sidebar-border">
                    <CardContent className="py-3">
                      <div className="text-xs text-sidebar-accent-foreground">
                        分类占位 1
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-sidebar-accent border-sidebar-border">
                    <CardContent className="py-3">
                      <div className="text-xs text-sidebar-accent-foreground">
                        分类占位 2
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-sidebar-accent border-sidebar-border">
                    <CardContent className="py-3">
                      <div className="text-xs text-sidebar-accent-foreground">
                        分类占位 3
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </ScrollArea>
          </aside>

          {/* 右侧主体区域 */}
          <main className="flex-1 flex flex-col overflow-hidden bg-background">
            {/* 顶部：日历标题和视图切换按钮 */}
            <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shrink-0">
              <h1 className="text-xl font-semibold text-card-foreground">
                日历标题
              </h1>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm">
                  日视图
                </Button>
                <Button variant="secondary" size="sm">
                  周视图
                </Button>
                <Button variant="secondary" size="sm">
                  月视图
                </Button>
                <Button variant="default" size="sm">
                  甘特图
                </Button>
              </div>
            </header>

            {/* 日历主体画布 */}
            <ScrollArea className="flex-1">
              <div className="p-6">
                {children}
              </div>
            </ScrollArea>
          </main>
        </div>
      </body>
    </html>
  );
}
